// POST   /api/uploads/image — upload a show poster or artist photo.
// DELETE /api/uploads/image — remove it (back to the fallback).
// ADR-0022: photos live in Vercel Blob; only this route writes image_url.
//
// POST body: multipart form with `target` ("show" | "artist"), `id` (uuid)
// and `file`. DELETE body: JSON { target, id }.
//
// Flow: auth → Zod-validate target/id → resolve the artist that owns the
// target → authorization (manage rights on that artist, or AUCKETS_ADMIN;
// 404 over 403) → Blob configured? (503 if not) → check the file's bytes
// (JPEG/PNG/WebP, ≤4 MB) → store → save URL → best-effort delete of the old
// photo.

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import {
  getArtistById,
  getShowById,
  updateArtistProfile,
  updateShowDetails,
  userCanManageArtist,
} from "@/lib/db/repositories";
import { blobConfigured, removePhoto, storePhoto } from "@/lib/images/blob";
import { checkImage } from "@/lib/images/validate";
import { uuidParam } from "@/lib/validators/uuid";

export const dynamic = "force-dynamic";

const TargetSchema = z.object({
  target: z.enum(["show", "artist"]),
  id: uuidParam,
});
type Target = z.infer<typeof TargetSchema>;

type ErrorBody = { error: string };

const REASON_MESSAGES = {
  empty: "That file is empty.",
  too_large: "Photos must be 4 MB or smaller.",
  not_an_image: "Use a JPEG, PNG or WebP photo.",
} as const;

// The target's owning artist and its current photo, or null if the target
// doesn't exist.
async function resolveTarget(
  t: Target,
): Promise<{ artistId: string; currentUrl: string | null } | null> {
  if (t.target === "show") {
    const show = await getShowById(db, t.id);
    return show ? { artistId: show.artistId, currentUrl: show.imageUrl } : null;
  }
  const artist = await getArtistById(db, t.id);
  return artist ? { artistId: artist.id, currentUrl: artist.imageUrl } : null;
}

async function authorize(
  userId: string,
  t: Target,
): Promise<{ ok: true; currentUrl: string | null } | { ok: false; res: NextResponse<ErrorBody> }> {
  const resolved = await resolveTarget(t);
  if (!resolved || !(await userCanManageArtist(db, userId, resolved.artistId))) {
    return { ok: false, res: NextResponse.json({ error: "not found" }, { status: 404 }) };
  }
  return { ok: true, currentUrl: resolved.currentUrl };
}

async function saveUrl(t: Target, url: string | null): Promise<void> {
  if (t.target === "show") await updateShowDetails(db, t.id, { imageUrl: url });
  else await updateArtistProfile(db, t.id, { imageUrl: url });
}

export async function POST(
  request: Request,
): Promise<NextResponse<{ url: string } | ErrorBody>> {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const parsed = TargetSchema.safeParse({ target: form.get("target"), id: form.get("id") });
  const file = form.get("file");
  if (!parsed.success || !(file instanceof Blob)) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const authz = await authorize(userId, parsed.data);
  if (!authz.ok) return authz.res;

  if (!blobConfigured()) {
    return NextResponse.json(
      { error: "Photo uploads aren't set up yet." },
      { status: 503 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = checkImage(bytes);
  if (!check.ok) {
    return NextResponse.json({ error: REASON_MESSAGES[check.reason] }, { status: 400 });
  }

  const folder = parsed.data.target === "show" ? "shows" : "artists";
  const url = await storePhoto(folder, parsed.data.id, bytes, check.kind);
  await saveUrl(parsed.data, url);
  await removePhoto(authz.currentUrl);
  return NextResponse.json({ url });
}

export async function DELETE(
  request: Request,
): Promise<NextResponse<{ ok: true } | ErrorBody>> {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let bodyJson: unknown;
  try {
    bodyJson = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const parsed = TargetSchema.safeParse(bodyJson);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const authz = await authorize(userId, parsed.data);
  if (!authz.ok) return authz.res;

  await saveUrl(parsed.data, null);
  await removePhoto(authz.currentUrl);
  return NextResponse.json({ ok: true });
}
