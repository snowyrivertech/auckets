// The row plan — Cope's row table, in the tab. Every row in seat-rank order:
// what's on sale (the row's cap), odd or even, where it starts filling, and
// after a run the offers that took it, best rank first, each with its side
// of the row and its seats. It is the seat map as a table (rowPlan reads the
// same view), for the question "how will each row be filled?". Hover an
// offer and the offer list below marks it, the same link the map has.

"use client";

import { memo, useMemo, useState } from "react";

import { usd } from "@/lib/sim/format";
import { rowPlan, type SeatMapView } from "@/lib/sim/seatmap";

// One <tr> per row; a stadium's few thousand are fine, but not unbounded.
export const MAX_PLAN_ROWS = 3000;

type Props = {
  view: SeatMapView;
  active: number | null; // an offer index lit elsewhere (a hovered seat or list row)
  onHover: (offer: number | null) => void;
};

const n = (v: number): string => v.toLocaleString("en-US");

export const SimulationRowPlan = memo(function SimulationRowPlan({
  view,
  active,
  onHover,
}: Props) {
  const plan = useMemo(() => rowPlan(view), [view]);
  const sections = useMemo(
    () => [...new Set(plan.map((l) => l.section))],
    [plan],
  );
  const [section, setSection] = useState("");
  const lines = section ? plan.filter((l) => l.section === section) : plan;
  const isRoom = view.offers.length === 0;

  const th =
    "sticky top-0 pb-1 pr-3 text-left font-sans text-[10px] font-semibold uppercase tracking-wide";
  const td = "py-[3px] pr-3 align-top font-mono text-[11px] whitespace-nowrap";
  const onSale = lines.reduce((s, l) => s + l.onSale, 0);
  const filled = lines.reduce((s, l) => s + l.filled, 0);

  return (
    <div>
      <div
        className="mb-2 flex flex-wrap items-center gap-3 font-sans text-[13px]"
        style={{ color: "var(--fg-muted)" }}
      >
        {sections.length > 1 && (
          <select
            aria-label="Section"
            className="rounded-md border px-2 py-1 font-sans text-[12px]"
            style={{
              borderColor: "var(--border-strong)",
              background: "var(--page)",
            }}
            value={section}
            onChange={(e) => setSection(e.target.value)}
          >
            <option value="">All sections</option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
        <span>
          {n(lines.length)} rows · {n(onSale)} seats on sale
          {isRoom ? "" : ` · ${n(filled)} filled, ${n(onSale - filled)} empty`}.
          Rows in seat-rank order — #1 is the row the top offer takes.
          {isRoom
            ? " Run a crowd to see who takes each row."
            : " Each row lists its offers best first: offer rank, group, price per ticket, side of the row (L/R/C), seats."}
        </span>
      </div>
      {lines.length > MAX_PLAN_ROWS ? (
        <p
          className="font-sans text-[13px]"
          style={{ color: "var(--fg-muted)" }}
        >
          {n(lines.length)} rows — pick a section to see its rows. offers.csv
          has every offer and its seats.
        </p>
      ) : (
        <div
          className="overflow-auto rounded-lg border"
          style={{ maxHeight: 520, borderColor: "var(--border)" }}
          onMouseLeave={() => onHover(null)}
        >
          <table className="w-full border-collapse">
            <thead>
              <tr
                style={{ color: "var(--fg-subtle)", background: "var(--page)" }}
              >
                <th className={`${th} pl-2 text-right`}>Rank</th>
                <th className={th}>Row</th>
                <th className={`${th} text-right`}>Cap</th>
                <th className={th}>Parity</th>
                <th className={th}>Fills from</th>
                {!isRoom && <th className={`${th} text-right`}>Filled</th>}
                {!isRoom && <th className={th}>Who took it</th>}
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => {
                const empty = l.onSale - l.filled;
                return (
                  <tr
                    key={view.rows[l.row]!.id}
                    data-plan-row={l.rowRank}
                    style={{ borderTop: "1px solid var(--border)" }}
                  >
                    <td
                      className={`${td} pl-2 text-right`}
                      style={{ color: "var(--fg-subtle)" }}
                    >
                      #{l.rowRank}
                    </td>
                    <td className={td}>
                      {l.section} {l.rowName}
                    </td>
                    <td
                      className={`${td} text-right`}
                      title={l.held > 0 ? `${l.held} held` : undefined}
                    >
                      {l.onSale}
                      {l.held > 0 ? (
                        <span style={{ color: "var(--fg-faint)" }}>
                          {" "}
                          +{l.held}h
                        </span>
                      ) : (
                        ""
                      )}
                    </td>
                    <td className={td} style={{ color: "var(--fg-muted)" }}>
                      {l.parity === undefined
                        ? "—"
                        : l.parity === "ODD"
                          ? "Odd"
                          : "Even"}
                    </td>
                    <td className={td} style={{ color: "var(--fg-muted)" }}>
                      {l.launch}
                    </td>
                    {!isRoom && (
                      <td className={`${td} text-right`}>
                        {l.filled}/{l.onSale}
                        {empty > 0 ? (
                          <span style={{ color: "var(--brand)" }}>
                            {" "}
                            · {empty} empty
                          </span>
                        ) : (
                          ""
                        )}
                      </td>
                    )}
                    {!isRoom && (
                      <td
                        className="py-[3px] pr-2 align-top font-mono text-[11px]"
                        style={{ whiteSpace: "normal" }}
                      >
                        {l.placements.map((p, i) => {
                          const on = active === p.offer;
                          return (
                            <span key={p.offer}>
                              {i > 0 && (
                                <span style={{ color: "var(--fg-faint)" }}>
                                  {" "}
                                  |{" "}
                                </span>
                              )}
                              <span
                                data-plan-offer={p.offer}
                                onMouseEnter={() => onHover(p.offer)}
                                className="rounded px-0.5"
                                style={{
                                  background: on
                                    ? "var(--marquee-100, #fdf3d8)"
                                    : "transparent",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                #{p.offerRank} ×{p.groupSize}{" "}
                                {usd(p.priceCents)} {p.side} {p.seats}
                              </span>
                            </span>
                          );
                        })}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
});
