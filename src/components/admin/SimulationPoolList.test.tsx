// The crowd before a run: every offer best first, what it asked for, and
// how far an auto-bid would raise it.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import type { PoolPreview } from "@/lib/sim/pool";

import { SimulationPoolList } from "./SimulationPoolList";

const pool: PoolPreview = {
  totalOffers: 2,
  tickets: 5,
  seatsOnSale: 4,
  offers: [
    { id: "a", offerRank: 1, groupSize: 2, priceCents: 15000, preference: "premium only", capCents: 18000 },
    { id: "b", offerRank: 2, groupSize: 3, priceCents: 9000, preference: "any section" },
  ],
};

describe("SimulationPoolList", () => {
  let container: HTMLDivElement;
  let root: Root;
  const mount = (ui: JSX.Element): void => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(ui));
  };
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("lists the crowd best first, with the ratio to the room and any auto-bid", () => {
    mount(<SimulationPoolList pool={pool} />);
    expect(container.textContent).toContain("offers for 5 tickets, on 4 seats for sale (1.25× the room)");
    expect(container.textContent).toContain("can climb the list");
    const rows = [...container.querySelectorAll("tbody tr")].map((r) => [...r.querySelectorAll("td")].map((c) => c.textContent));
    expect(rows).toEqual([
      ["1", "2", "$150.00", "premium only", "$180.00 (auto-bid)"],
      ["2", "3", "$90.00", "any section", ""],
    ]);
  });

  it("drops the raise column for a plain crowd", () => {
    mount(<SimulationPoolList pool={{ ...pool, offers: pool.offers.map((o) => ({ id: o.id, offerRank: o.offerRank, groupSize: o.groupSize, priceCents: o.priceCents, preference: o.preference })) }} />);
    expect(container.textContent).not.toContain("Would raise to");
    expect(container.querySelector("tbody tr")!.querySelectorAll("td").length).toBe(4);
  });

  it("only counts a crowd too big to list", () => {
    mount(<SimulationPoolList pool={{ ...pool, totalOffers: 9000, offers: [] }} />);
    expect(container.textContent).toContain("Too many to list here");
    expect(container.querySelector("table")).toBeNull();
  });
});
