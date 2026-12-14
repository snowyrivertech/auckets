import { describe, expect, it } from "vitest";

import { checkOfferRevision } from "./revision";

const current = { pricePerTicketCents: 5_000, groupSize: 2 };

describe("checkOfferRevision", () => {
  it("allows raising the price", () => {
    expect(checkOfferRevision(current, { pricePerTicketCents: 6_000, groupSize: 2 })).toEqual({ ok: true });
  });

  it("allows adding people to the group", () => {
    expect(checkOfferRevision(current, { pricePerTicketCents: 5_000, groupSize: 4 })).toEqual({ ok: true });
  });

  it("allows an unchanged offer (a retry, or other fields only)", () => {
    expect(checkOfferRevision(current, current)).toEqual({ ok: true });
  });

  it("refuses a lower price per ticket, even with a bigger group", () => {
    const r = checkOfferRevision(current, { pricePerTicketCents: 4_999, groupSize: 6 });
    expect(r).toMatchObject({ ok: false, code: "price_lowered" });
    if (!r.ok) expect(r.message).toContain("$50.00");
  });

  it("refuses a smaller group, even at a higher price", () => {
    const r = checkOfferRevision(current, { pricePerTicketCents: 9_000, groupSize: 1 });
    expect(r).toMatchObject({ ok: false, code: "group_shrunk" });
  });
});
