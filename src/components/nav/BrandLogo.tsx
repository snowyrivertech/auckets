// BrandLogo — the ticket-stub "A" mark beside the AUCKETS wordmark, used in
// the site header (and anywhere else the full lockup belongs).
//
// The mark is design/assets/logo-mark.svg inlined so its "A" is set in the
// self-hosted Bricolage face (an <img> of the SVG file would fall back to a
// system font, because next/font faces aren't visible inside an image).
// The pattern id is namespaced so two logos on one page don't collide.
//
// Decorative: the visible wordmark carries the name, so the SVG is
// aria-hidden and the link around the logo needs no extra label.

type Props = {
  /** Height of the mark in px; the wordmark scales with it. */
  size?: number;
  /** Ink (default) for light surfaces, inverse for dark ones. */
  tone?: "ink" | "inverse";
};

export function BrandLogo({ size = 26, tone = "ink" }: Props) {
  const tile = tone === "ink" ? "var(--ink-900)" : "var(--paper)";
  const glyph = tone === "ink" ? "var(--paper)" : "var(--ink-900)";
  const patternId = `auckets-perf-${tone}`;

  return (
    <span className="inline-flex items-center" style={{ gap: size * 0.36 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        aria-hidden
        focusable="false"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <pattern
            id={patternId}
            x="0"
            y="0"
            width="8"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="7" r="2" fill={glyph} />
          </pattern>
        </defs>
        <rect x="6" y="6" width="108" height="108" rx="20" fill={tile} />
        <rect x="84" y="14" width="8" height="92" fill={`url(#${patternId})`} />
        <text
          x="14"
          y="92"
          fill={glyph}
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 92,
            letterSpacing: "-0.04em",
            fontVariationSettings: '"opsz" 72',
          }}
        >
          A
        </text>
      </svg>
      <span
        className="wordmark"
        style={{
          fontSize: size * 0.72,
          lineHeight: 1,
          color: tone === "ink" ? "var(--ink-900)" : "var(--paper)",
        }}
      >
        AUCKETS
      </span>
    </span>
  );
}
