-- Deny-all RLS posture (CLAUDE.md / SECURITY.md rule 26): every public table
-- has RLS enabled with no policy, so a leaked anon key gets nothing via
-- PostgREST. The app reaches these tables only through the server-side Drizzle
-- (owner) connection, which bypasses RLS. No policy is added — the
-- rls_enabled_no_policy advisors are the intended state.
--
-- Migrations 0000-0002 created these 17 tables without enabling RLS; the old
-- Supabase project had it switched on by hand, outside the migration files, so
-- a database built from the files alone left them open. 0004 and 0005 already
-- enable it on displacement_events and stripe_webhook_events. ENABLE on a table
-- that already has RLS on is a no-op, so this is safe to apply anywhere.
ALTER TABLE "allocation_logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "artist_members" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "artist_requests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "artists" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "bond_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "holds" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "offer_idempotency_keys" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "offer_revisions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "offers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "resales" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "seat_assignments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "shows" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "ticket_scans" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "tickets" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "venue_architectures" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "venues" ENABLE ROW LEVEL SECURITY;
