// Per-show link-preview card (batch 2). When an artist shares a show link,
// the preview shows that show — artist, venue, city, date — instead of the
// generic site card, over the show's photo when it has one (ADR-0022).
//
// Same visibility rule as the public page: a draft or unknown show gets the
// generic brand line, revealing nothing. Poster-level data only.
//
// Rendered on request (it reads the database), in the Node runtime because
// the db client needs it. Colour literals mirror design-system.css, as in
// the root opengraph-image.tsx.
//
// WebP photos are skipped (the OG renderer can't decode them); those shows
// get the typographic card.

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { db } from "@/lib/db";
import { getShowById } from "@/lib/db/repositories";
import { isBlobUrl } from "@/lib/images/validate";
import { DEFAULT_TZ, presentShowDetail } from "@/lib/presenters";
import { uuidParam } from "@/lib/validators/uuid";

export const runtime = "nodejs";
export const alt = "A show on AUCKETS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK_900 = "#0E0F0C";
const PAPER = "#F4F1E8";
const MARQUEE = "#C99A4B";
const GREENWOOD_300 = "#6A8F6F";

type Card = { artist: string; venue: string; line: string; photo: string | null };

async function loadCard(showId: string): Promise<Card | null> {
  if (!uuidParam.safeParse(showId).success) return null;
  const show = await getShowById(db, showId);
  if (!show || show.status === "draft") return null;
  const view = presentShowDetail(show, new Date(), DEFAULT_TZ);
  const photo = view.details.imageUrl;
  return {
    artist: view.artist,
    venue: view.venue,
    line: [view.city, view.dateLong].filter(Boolean).join("  ·  "),
    photo: photo && isBlobUrl(photo) && !photo.toLowerCase().endsWith(".webp") ? photo : null,
  };
}

export default async function ShowOpengraphImage({
  params,
}: {
  params: { showId: string };
}) {
  const [card, bricolageBold] = await Promise.all([
    loadCard(params.showId),
    readFile(join(process.cwd(), "src/app/_brand/BricolageGrotesque-Bold.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: INK_900,
          fontFamily: "Bricolage Grotesque",
        }}
      >
        {card?.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.photo}
            alt=""
            width={1200}
            height={630}
            style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }}
          />
        )}
        {card?.photo && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 1200,
              height: 630,
              backgroundImage: "linear-gradient(90deg, rgba(14,15,12,0.92) 0%, rgba(14,15,12,0.7) 55%, rgba(14,15,12,0.25) 100%)",
            }}
          />
        )}

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "64px 80px",
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 700, color: PAPER, letterSpacing: "-0.03em" }}>
            AUCKETS
          </div>

          {card ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: MARQUEE, letterSpacing: "0.12em", marginBottom: 18 }}>
                {card.artist.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: card.venue.length > 22 ? 84 : 112,
                  fontWeight: 700,
                  color: PAPER,
                  letterSpacing: "-0.035em",
                  lineHeight: 1,
                  maxWidth: 1000,
                }}
              >
                {card.venue}
              </div>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#C8C4B7", marginTop: 22 }}>
                {card.line}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 88, fontWeight: 700, color: PAPER, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Live music, seated fairly.
            </div>
          )}

          <div style={{ fontSize: 26, fontWeight: 700, color: GREENWOOD_300, letterSpacing: "0.04em" }}>
            Name your price · Sit with your people · No fees on top
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Bricolage Grotesque", data: bricolageBold, weight: 700, style: "normal" }],
    },
  );
}
