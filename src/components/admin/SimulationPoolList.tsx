// The crowd before a run — every offer in the pool, best rank first, with
// what it asked for. Cope (2026-12) wanted the offer pool on the page
// beside the room and its row ranks, before anyone is seated: this is that
// list. Where each offer lands is the run's job (SimulationOfferList).

"use client";

import { usd } from "@/lib/sim/format";
import type { PoolPreview } from "@/lib/sim/pool";

const n = (v: number): string => v.toLocaleString("en-US");

export function SimulationPoolList({ pool }: { pool: PoolPreview }) {
  const ratio = pool.seatsOnSale > 0 ? pool.tickets / pool.seatsOnSale : 0;
  // Only a crowd with auto-bids or private offers needs the last column.
  const raises = pool.offers.some((o) => o.capCents !== undefined || o.privateCents !== undefined);
  const th = "sticky top-0 pb-1 text-left font-sans text-[10px] font-semibold uppercase tracking-wide";
  const td = "py-[3px] font-mono text-[11px]";
  return (
    <div>
      <div className="mb-2 font-sans text-[13px]" style={{ color: "var(--fg-muted)" }}>
        <strong style={{ color: "var(--fg)" }}>{n(pool.totalOffers)}</strong> offers for {n(pool.tickets)} tickets, on {n(pool.seatsOnSale)} seats for sale ({ratio.toFixed(2)}× the room). Best first: price per ticket, then a larger group ahead of a smaller one, then whoever offered first.{raises ? " Auto-bids and private offers can climb the list once the run starts." : ""} Run it to see where each one sits.
      </div>
      {pool.offers.length === 0 && pool.totalOffers > 0 ? (
        <p className="font-sans text-[13px]" style={{ color: "var(--fg-muted)" }}>
          Too many to list here. After a run, offers.csv has every one, in rank order.
        </p>
      ) : (
        <div className="overflow-y-auto rounded-lg border" style={{ maxHeight: 360, borderColor: "var(--border)" }}>
          <table className="w-full border-collapse" data-pool-list>
            <thead>
              <tr style={{ color: "var(--fg-subtle)", background: "var(--page)" }}>
                <th className={`${th} pl-2 pr-2 text-right`}>#</th>
                <th className={`${th} pr-2 text-right`}>Group</th>
                <th className={`${th} pr-2 text-right`}>Per ticket</th>
                <th className={`${th} pr-2`}>Asks for</th>
                {raises && <th className={`${th} pr-2`}>Would raise to</th>}
              </tr>
            </thead>
            <tbody>
              {pool.offers.map((o) => (
                <tr key={o.id} style={{ borderTop: "1px solid var(--border)" }}>
                  <td className={`${td} pl-2 pr-2 text-right`} style={{ color: "var(--fg-subtle)" }}>
                    {o.offerRank}
                  </td>
                  <td className={`${td} pr-2 text-right`}>{o.groupSize}</td>
                  <td className={`${td} pr-2 text-right`}>{usd(o.priceCents)}</td>
                  <td className={`${td} pr-2`} style={{ color: "var(--fg-muted)" }}>
                    {o.preference}
                  </td>
                  {raises && (
                    <td className={`${td} pr-2`} style={{ color: "var(--fg-muted)" }}>
                      {o.capCents !== undefined ? `${usd(o.capCents)} (auto-bid)` : o.privateCents !== undefined ? `${usd(o.privateCents)} (private)` : ""}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
