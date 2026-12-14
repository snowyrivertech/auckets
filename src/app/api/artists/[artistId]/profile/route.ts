// PATCH /api/artists/[artistId]/profile — edit the artist's public bio
// (ADR-0022). The photo is set by the upload route, not here.
//
// Flow: auth → Zod-validate path + body → authorization (member who can
// manage the artist, or AUCKETS_ADMIN; 404 over 403) → update.

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { updateArtistProfile, userCanManageArtist } from "@/lib/db/repositories";
import { ArtistProfilePatchSchema } from "@/lib/validators/event-details";
import { uuidParam } from "@/lib/validators/uuid";

export const dynamic = "force-dynamic";

const ParamsSchema = z.object({ artistId: uuidParam });

type ErrorBody = { error: string; details?: unknown };

export async function PATCH(
  request: Request,
  { params }: { params: { artistId: string } },
): Promise<NextResponse<{ ok: true } | ErrorBody>> {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsedParams = ParamsSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "invalid artistId" }, { status: 400 });
  }

  let bodyJson: unknown;
  try {
    bodyJson = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const parsed = ArtistProfilePatchSchema.safeParse(bodyJson);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid body", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const { artistId } = parsedParams.data;
  const allowed = await userCanManageArtist(db, userId, artistId);
  if (!allowed) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const updated = await updateArtistProfile(db, artistId, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
