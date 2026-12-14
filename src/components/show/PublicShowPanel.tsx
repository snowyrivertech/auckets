// PublicShowPanel — what a signed-out visitor sees below the ShowHeader on
// /shows/[showId]. Replaces the old hard redirect to /sign-in, so a show
// link an artist shares (Instagram, a newsletter) opens on the show itself
// instead of a login wall.
//
// Poster-level only, same rule as the landing hero: the tiers and their
// starting offers (artist-set floors, not demand), seat counts per tier
// (capacity, not fill), and how the night works. No room fill, no
// "min offer to get in", no projection — those stay behind sign-in, and the
// projection API keeps its own auth check.
//
// The sign-in/up buttons force-redirect back to this show, so a fan who
// signs up from here lands on the offer dial, not the dashboard.

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MarqueeButton } from "@/components/ui/MarqueeButton";
import { type ShowDetailView, type TierBand } from "@/lib/presenters";

type Props = {
  show: ShowDetailView;
  tiers: readonly TierBand[];
};

export function PublicShowPanel({ show, tiers }: Props) {
  const returnTo = `/shows/${show.id}`;
  const isOpen = show.status === "open";

  return (
    <div className="flex flex-col gap-6">
      <Card variant="outline" style={{ padding: 28, boxShadow: "4px 4px 0 0 var(--ink-900)" }}>
        <Eyebrow className="mb-2.5">
          {isOpen ? "Offers are open" : show.statusLabel}
        </Eyebrow>
        <h2 className="mb-3">
          {isOpen ? "Name your price for this show." : "Offers aren't open right now."}
        </h2>
        <p style={{ color: "var(--ink-600)", maxWidth: 560 }}>
          {isOpen
            ? "Tell us how many tickets you want and what you'd pay for each. When offers close, every seat is settled at once: the best offers get the best seats, and your group always sits together. Your card is only charged if you get seats."
            : "Create an account to hear when this show opens for offers."}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <SignUpButton
            mode="modal"
            forceRedirectUrl={returnTo}
            signInForceRedirectUrl={returnTo}
          >
            <MarqueeButton iconAfter={<ArrowRight size={18} strokeWidth={1.75} aria-hidden />}>
              {isOpen ? "Make an offer" : "Create an account"}
            </MarqueeButton>
          </SignUpButton>
          <SignInButton
            mode="modal"
            forceRedirectUrl={returnTo}
            signUpForceRedirectUrl={returnTo}
          >
            <Button variant="ghost">I already have an account</Button>
          </SignInButton>
        </div>
      </Card>

      {tiers.length > 0 && (
        <Card style={{ padding: 28 }}>
          <Eyebrow className="mb-4">The room</Eyebrow>
          <ul className="m-0 flex list-none flex-col p-0">
            {tiers.map((t, i) => (
              <li
                key={t.tier}
                className="flex items-baseline justify-between gap-4 py-3"
                style={{
                  borderTop: i === 0 ? "none" : "1px solid var(--border)",
                }}
              >
                <div>
                  <div className="font-sans font-semibold" style={{ fontSize: 16 }}>
                    {t.label}
                  </div>
                  <div className="font-sans" style={{ fontSize: 13, color: "var(--ink-500)" }}>
                    {t.totalSeats.toLocaleString("en-US")} seats
                  </div>
                </div>
                {t.floorDisplay && (
                  <div className="text-right">
                    <div
                      className="font-sans uppercase"
                      style={{ fontSize: 10, letterSpacing: "0.1em", color: "var(--fg-muted)" }}
                    >
                      Offers from
                    </div>
                    <div className="font-mono tabular-nums" style={{ fontSize: 18 }}>
                      {t.floorDisplay.replace(/\+$/, "")}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4" style={{ fontSize: 13, color: "var(--ink-500)" }}>
            Prices are per ticket. You pay exactly what you offer — no service fees
            on top.
          </p>
        </Card>
      )}
    </div>
  );
}
