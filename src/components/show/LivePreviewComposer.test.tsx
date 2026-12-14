// The offer composer has to render with no Stripe publishable key: that is the
// documented dormant mode (env.ts — the composer falls back to the dev-stub
// submit path), and it is how every environment starts out before Stripe is
// set up. It used to crash there: the form called useStripe()/useElements()
// unconditionally, but was only wrapped in <Elements> when a key existed, and
// those hooks throw outside an <Elements> provider ("Could not find Elements
// context"). The fan saw a blank "Application error" on the show page.
//
// The unit-test env (vitest.config.ts) sets no NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
// so this renders the composer exactly as a Stripe-less deploy does.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { ShowDetailView } from "@/lib/presenters";
import type { FanSection } from "@/lib/presenters/venue-preview";

import { LivePreviewComposer } from "./LivePreviewComposer";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
}));

const show: ShowDetailView = {
  id: "44444444-4444-4444-4444-444444444444",
  artist: "Citizen Cope",
  venue: "Cope's place",
  city: "Brooklyn, NY",
  dateLong: "Sunday, January 10, 2027",
  status: "open",
  statusLabel: "Offers open",
  bindingCountdown: "Seats lock in 28d",
  tierFloorsCents: { premium: 6000, mid: 4000 },
  maxGroupSize: 10,
  activeRowIds: ["row_a", "row_b"],
  bleacherEnabled: false,
  bleacherCapacity: 0,
  bleacherPriceCents: null,
  details: {
    doorsTime: "7:30pm",
    showTime: null,
    ageLabel: null,
    venueName: "Cope's place",
    venueAddress: null,
    directionsUrl: null,
    description: null,
    artistName: "Citizen Cope",
    artistBio: null,
    imageUrl: null,
  },
  venueArchitecture: {
    id: "33333333-3333-3333-3333-333333333333",
    version: 1,
    rows: [
      {
        id: "row_a",
        area: "orchestra",
        section: "main",
        rowName: "A",
        rowRank: 1,
        capacity: 4,
        parity: "EVEN",
        lean: "CENTER",
        seatNumbers: ["1", "2", "3", "4"],
        holds: [],
        tier: "premium",
        isGa: false,
      },
      {
        id: "row_b",
        area: "orchestra",
        section: "main",
        rowName: "B",
        rowRank: 2,
        capacity: 4,
        parity: "EVEN",
        lean: "CENTER",
        seatNumbers: ["1", "2", "3", "4"],
        holds: [],
        tier: "mid",
        isGa: false,
      },
    ],
  },
};

const unfilledRow = (rowId: string, rowName: string, rowRank: number) => ({
  rowId,
  rowName,
  rowRank,
  isYourRow: false,
  seats: ["1", "2", "3", "4"].map((number) => ({ number, status: "unfilled" as const })),
});

const sections: FanSection[] = [
  { tier: "Premium", rows: [unfilledRow("row_a", "A", 1)] },
  { tier: "Mid", rows: [unfilledRow("row_b", "B", 2)] },
];

describe("LivePreviewComposer without a Stripe key", () => {
  it("renders the offer form instead of throwing", () => {
    let html = "";
    expect(() => {
      html = renderToStaticMarkup(
        <LivePreviewComposer
          show={show}
          existingOffer={null}
          sections={sections}
          venueName="Cope's place"
          capacity={8}
          initialProjection={null}
        />,
      );
    }).not.toThrow();
    // The price dial is the composer's centerpiece — proof the form rendered.
    expect(html).toContain('type="range"');
  });
});
