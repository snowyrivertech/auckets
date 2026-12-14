// ShowPosterCard — one show on the public lineup, as a poster rather than a
// list row (batch 2). With a photo (ADR-0022) the top is the image; without
// one it's a typographic poster in the brand's ink and marquee colours, so a
// lineup of shows with no photos still looks deliberate, not empty.
//
// Poster-level data only (same rule as the landing hero): artist, venue,
// city, date, status. Server-rendered; the whole card is the link.

import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import type { ShowSummaryView } from "@/lib/presenters";

type Props = {
  show: ShowSummaryView;
  imageUrl: string | null;
};

export function ShowPosterCard({ show, imageUrl }: Props) {
  const isOpen = show.status === "open";
  return (
    <Link
      href={`/shows/${show.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border hover:opacity-100 transition-[box-shadow,transform] duration-150 hover:shadow-[var(--shadow-md)] motion-safe:hover:-translate-y-0.5"
      style={{ background: "var(--page)", borderColor: "var(--border)", borderBottomColor: "var(--border)" }}
    >
      <div className="relative" style={{ aspectRatio: "4 / 3" }}>
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={`${show.artist} at ${show.venue}`}
            fill
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div
            className="flex h-full flex-col justify-between p-5"
            style={{ background: "var(--ink-900)", color: "var(--paper)" }}
          >
            <span
              className="font-mono uppercase"
              style={{ fontSize: 11, letterSpacing: "0.12em", color: "var(--marquee-300)" }}
            >
              Live · {show.city ?? show.venue}
            </span>
            <span
              className="font-display"
              style={{
                fontSize: 34,
                lineHeight: 0.98,
                fontWeight: 700,
                letterSpacing: "-0.035em",
                fontVariationSettings: '"opsz" 72',
              }}
            >
              {show.artist}
            </span>
          </div>
        )}
      </div>

      {/* Stub — the perforated edge echoes the landing hero's ticket card. */}
      <div style={{ borderTop: "1px dashed var(--border-strong)" }} />

      <div className="flex flex-1 flex-col gap-1 p-5">
        <div className="flex items-start justify-between gap-3">
          {/* The typographic poster already leads with the artist; only
              repeat the name here when the top is a photo. */}
          <div className="font-sans text-[13px] font-medium uppercase" style={{ letterSpacing: "0.06em", color: "var(--fg-muted)" }}>
            {imageUrl ? show.artist : ""}
          </div>
          <Badge tone={isOpen ? "open" : "upcoming"} pulse={isOpen}>
            {show.statusLabel}
          </Badge>
        </div>
        <div className="font-display" style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
          {show.venue}
        </div>
        <div className="font-sans" style={{ fontSize: 14, color: "var(--ink-600)" }}>
          {[show.city, show.dateLong].filter(Boolean).join(" · ")}
        </div>
        {show.closes && (
          <div className="mt-auto pt-3 font-mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>
            {show.closes}
          </div>
        )}
      </div>
    </Link>
  );
}
