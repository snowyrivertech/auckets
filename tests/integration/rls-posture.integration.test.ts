// Guards the deny-all RLS posture (CLAUDE.md / SECURITY.md rule 26) at the
// level that actually matters: the database the migration files build.
//
// Why this exists: migrations 0000-0002 created 17 tables without enabling
// RLS. The original Supabase project had it switched on by hand, so nothing
// noticed until that project was lost and a new one was rebuilt from the
// files — with 17 tables open to the anon/PostgREST path. 0007 closed the gap;
// this test fails if a future migration adds a table and forgets
// `ENABLE ROW LEVEL SECURITY`, or adds a policy (which needs an ADR).
//
// globalSetup has already run every migration into the test database, so
// pg_catalog here reflects exactly what `drizzle/migrations` produces.

import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "@/lib/db";

describe("RLS posture of the migrated schema", () => {
  it("has RLS enabled on every public table", async () => {
    const rows = await db.execute<{ relname: string; rls: boolean }>(sql`
      SELECT c.relname, c.relrowsecurity AS rls
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
      ORDER BY c.relname
    `);

    const tables = [...rows];
    expect(tables.length).toBeGreaterThan(0);
    const withoutRls = tables.filter((t) => !t.rls).map((t) => t.relname);
    expect(withoutRls).toEqual([]);
  });

  it("has no RLS policies (deny-all; adding one needs an ADR)", async () => {
    const rows = await db.execute<{ policy: string }>(sql`
      SELECT tablename || '.' || policyname AS policy
      FROM pg_policies
      WHERE schemaname = 'public'
    `);

    expect([...rows].map((r) => r.policy)).toEqual([]);
  });
});
