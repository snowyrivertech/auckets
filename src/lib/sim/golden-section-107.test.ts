/** @vitest-environment node */
// Golden fixture: Cope's Section 107 dual-aisle pointer report (Daikin Park,
// 2026-03-09) — his 372 winning bids, run through the shipped greedy engine
// on Field Box 107 with every row filling from both aisles inward, odd rows
// from the left aisle and even rows from the right (VenueRow.aisleStart).
// Every bid must land in the row and seats his report gives it. If an engine
// change moves one, that is a decision, not a test to update quietly.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { offersFromCsv, parseCsv } from "./pool";
import { runScenario } from "./run";
import { parseVenueFile } from "./venue";

const ROOT = process.cwd();
const venue = parseVenueFile(JSON.parse(readFileSync(join(ROOT, "sim/venues/daikin-107-dual-aisle.json"), "utf8")), "daikin-107-dual-aisle.json");
const offers = offersFromCsv(readFileSync(join(ROOT, "sim/pools/section-107-cope.csv"), "utf8"));
const expected = parseCsv(readFileSync(join(ROOT, "sim/pools/section-107-cope-expected.csv"), "utf8")).slice(1);

describe("golden — Cope's Section 107 bids, dual-aisle alternating (greedy)", () => {
  const out = runScenario({ scenario: { name: "golden-107", venue: venue.name, pool: { file: "sim/pools/section-107-cope.csv" } }, venue, poolOffers: offers });
  const run = out.runs[0]!;

  it("inputs match his report: 40 rows, 789 seats, 372 bids", () => {
    expect(venue.rows).toHaveLength(40);
    expect(out.venueSummary[0]).toMatchObject({ capacity: 789 });
    expect(out.offerSummary).toMatchObject({ offers: 372, ticketsRequested: 789 });
  });

  it("closes the section clean at his gross", () => {
    expect(run.violations).toEqual([]);
    expect(run.metrics.fill).toMatchObject({ placedSeats: 789, emptySeats: 0 });
    expect(run.metrics.revenue).toMatchObject({ grossPlacedCents: 10516800 });
  });

  it("seats every bid where his report seats it", () => {
    const result = run.result!;
    const rowName = new Map(venue.rows.map((r) => [r.id, r.rowName]));
    const seatsOf = new Map<string, { row: string; seats: number[] }>();
    for (const a of result.assignments) {
      const e = seatsOf.get(a.offerId) ?? { row: rowName.get(a.venueRowId)!, seats: [] };
      e.seats.push(Number(a.seatNumber));
      seatsOf.set(a.offerId, e);
    }
    const got = expected.map(([, bid]) => {
      const e = seatsOf.get(`b${bid}`);
      if (!e) return `${bid}: unseated`;
      const s = e.seats.sort((x, y) => x - y);
      return `${bid}: row ${e.row} ${s.length === 1 ? s[0] : `${s[0]}-${s[s.length - 1]}`}`;
    });
    expect(got).toEqual(expected.map(([, bid, , , row, , span]) => `${bid}: row ${row} ${span}`));
  });
});
