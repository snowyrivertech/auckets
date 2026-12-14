// Top of the Show page. Matches the prototype's header block in
// design/ui_kits/auckets/screens/Show.jsx (lines 38-55):
//
//   Eyebrow (artist · city)
//   h1 (venue, display font, large)
//   dateLong (sans, body)
//   ─────  (status badge + binding countdown on the right)
//
// Server-rendered — no client JS needed for the header itself.

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { EventFacts } from "@/components/show/EventFacts";
import { Badge } from "@/components/ui/Badge";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { type MinToGetInView, type ShowDetailView } from "@/lib/presenters";

type Props = {
  show: ShowDetailView;
  // "Minimum bid to get in" tracker shown top-right while offers are open
  // (QA 2026-05-29). Optional so other callers of ShowHeader don't have to
  // compute it; the block is hidden unless the window is open.
  minToGetIn?: MinToGetInView | undefined;
  // Where "Back to shows" goes: the dashboard for signed-in fans (default),
  // the public lineup for signed-out visitors.
  backHref?: string;
};

export function ShowHeader({ show, minToGetIn, backHref = "/dashboard" }: Props) {
  // Status badge on the show page uses the show's own status, not an
  // offer-derived tone. The composer is where the fan's offer takes
  // shape; the badge here is "what state is the show in" — which is
  // always `open` if a fan can compose an offer at all.
  const tone = show.status === "open" ? "open" : "upcoming";

  return (
    <header className="mb-9">
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-1.5 border-0 font-sans text-[13px]"
        style={{ color: "var(--fg-muted)" }}
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden />
        Back to shows
      </Link>

      {/* Poster / artist photo (ADR-0022). Without one, the typographic
          header below stands on its own, as before. */}
      {show.details.imageUrl && (
        <div
          className="relative mb-7 overflow-hidden rounded-xl"
          style={{ aspectRatio: "16 / 7", background: "var(--paper-2)", border: "1px solid var(--border)" }}
        >
          <Image
            src={show.details.imageUrl}
            alt={`${show.artist} at ${show.venue}`}
            fill
            priority
            sizes="(min-width: 900px) 900px, 100vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      )}

      {/* Side by side from sm up; on a phone the status column drops under
          the title (left-aligned) so neither gets squeezed. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <Eyebrow className="mb-2.5">
            {show.artist}
            {show.city ? ` · ${show.city}` : ""}
          </Eyebrow>
          <h1
            className="font-display"
            style={{
              fontSize: "clamp(2.5rem, 10vw, 3.5rem)",
              lineHeight: 1,
              letterSpacing: "-0.035em",
              fontVariationSettings: '"opsz" 72',
            }}
          >
            {show.venue}
          </h1>
          <div
            className="mt-3 font-sans text-[15px]"
            style={{ color: "var(--ink-600)" }}
          >
            {show.dateLong}
          </div>
          <EventFacts details={show.details} />
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <Badge tone={tone} pulse={tone === "open"}>
            {show.statusLabel}
          </Badge>

          {/* Minimum-bid-to-get-in tracker. Only while offers are open —
              before/after the window there's no live "what it takes" number
              to show. (QA 2026-05-29.) */}
          {show.status === "open" && minToGetIn && (
            <div className="flex flex-col items-start sm:items-end">
              <span
                className="font-sans text-[10px] uppercase tracking-[0.1em]"
                style={{ color: "var(--fg-muted)" }}
              >
                Min offer to get in
              </span>
              <span
                className="font-mono tabular-nums leading-none"
                style={{
                  fontSize: 22,
                  letterSpacing: "-0.01em",
                  color: minToGetIn.isCutoff
                    ? "var(--greenwood-600)"
                    : "var(--fg)",
                }}
              >
                {minToGetIn.label}
              </span>
              <span
                className="mt-0.5 font-sans text-[11px]"
                style={{ color: "var(--ink-500)" }}
              >
                {minToGetIn.sub}
              </span>
            </div>
          )}

          <span
            className="font-mono text-xs"
            style={{ color: "var(--ink-500)" }}
          >
            {show.status === "open"
              ? `Seats lock in ${show.bindingCountdown}`
              : show.bindingCountdown}
          </span>
        </div>
      </div>
    </header>
  );
}
