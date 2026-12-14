// PATCH /api/shows/[showId]/details — edit a show's public presentation
// (ADR-0022): "about this show", age restriction, show start time, and the
// venue's street address. Editable at any status: none of these fields touch
// offers, seating or money.
//
// Flow: auth → Zod-validate path + body → load show → authorization (artist
// member of the show's artist, or AUCKETS_ADMIN; 404 over 403 like
// /announce) → cross-field check → update.
//
// venueAddress is stored on the venue, so it changes every show at that
// venue. Same authorization: managing a show at a venue lets you correct its
// address (artists already create venues inline in ShowCreate).

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import {
  getShowById,
  updateShowDetails,
  updateVenueAddress,
  userCanManageArtist,
} from "@/lib/db/repositories";
import { ShowDetailsPatchSchema } from "@/lib/validators/event-details";
import { uuidParam } from "@/lib/validators/uuid";

export const dynamic = "force-dynamic";

const ParamsSchema = z.object({ showId: uuidParam });

// A show can't start before doors, and a start time more than 12 hours after
// doors is almost certainly a date typo.
const MAX_DOORS_TO_SHOW_MS = 12 * 60 * 60 * 1000;

type ErrorBody = { error: string; details?: unknown };

export async function PATCH(
  request: Request,
  { params }: { params: { showId: string } },
): Promise<NextResponse<{ ok: true } | ErrorBody>> {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsedParams = ParamsSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "invalid showId" }, { status: 400 });
  }

  let bodyJson: unknown;
  try {
    bodyJson = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const parsed = ShowDetailsPatchSchema.safeParse(bodyJson);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid body", details: parsed.error.issues },
      { status: 400 },
    );
  }
  const patch = parsed.data;

  const show = await getShowById(db, parsedParams.data.showId);
  if (!show) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const allowed = await userCanManageArtist(db, userId, show.artistId);
  if (!allowed) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  if (patch.showStartsAt) {
    const gap = patch.showStartsAt.getTime() - show.doorsAt.getTime();
    if (gap < 0 || gap > MAX_DOORS_TO_SHOW_MS) {
      return NextResponse.json(
        { error: "show start must be between doors and 12 hours after doors" },
        { status: 400 },
      );
    }
  }

  const { venueAddress, ...showFields } = patch;
  await updateShowDetails(db, show.id, showFields);
  if (venueAddress !== undefined) {
    await updateVenueAddress(db, show.venueId, venueAddress);
  }

  return NextResponse.json({ ok: true });
}
