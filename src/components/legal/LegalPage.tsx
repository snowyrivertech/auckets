// LegalPage — shared renderer for /terms, /privacy and /refunds. The text
// lives as data in src/lib/legal/*.ts so reviewers edit words, not JSX.
//
// While LEGAL_PAGES_APPROVED is false:
//   - a "Draft — not yet in effect" banner sits at the top;
//   - each section's `review` note shows in a highlighted box;
//   - any [BRACKETED PLACEHOLDER] in the text is highlighted, so an unfilled
//     company detail is impossible to miss.
// Once approved, the banner and notes disappear and placeholders render as
// plain text (there should be none left by then).

import Link from "next/link";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { COMPANY, LEGAL_PAGES_APPROVED } from "@/lib/legal/company";
import type { LegalDoc } from "@/lib/legal/types";

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Payments & refunds" },
] as const;

// Split text on [PLACEHOLDER] tokens and highlight them in draft mode.
function WithPlaceholders({ text }: { text: string }) {
  if (LEGAL_PAGES_APPROVED) return <>{text}</>;
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((part, i) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <mark
            key={i}
            className="rounded px-1 font-mono"
            style={{ background: "var(--marquee-100)", color: "var(--marquee-700)", fontSize: "0.9em" }}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function LegalPage({ doc, path }: { doc: LegalDoc; path: string }) {
  return (
    <main style={{ background: "var(--paper)" }}>
      <div className="mx-auto px-5 pb-20 pt-10 md:px-8" style={{ maxWidth: 760 }}>
        {!LEGAL_PAGES_APPROVED && (
          <div
            role="note"
            className="mb-8 rounded-lg border px-4 py-3 font-sans"
            style={{
              background: "var(--marquee-100)",
              borderColor: "var(--marquee-300)",
              color: "var(--marquee-700)",
              fontSize: 13,
            }}
          >
            <strong>Draft — not yet in effect.</strong> This text is under review.
            Highlighted items are placeholders or open questions for the reviewer.
          </div>
        )}

        <nav aria-label="Policies" className="mb-8 flex flex-wrap gap-4 font-sans" style={{ fontSize: 13 }}>
          {LEGAL_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={l.href === path ? "page" : undefined}
              className={l.href === path ? "" : "quiet"}
              style={{ color: l.href === path ? "var(--fg)" : "var(--fg-muted)" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <Eyebrow className="mb-3">
          Effective <WithPlaceholders text={COMPANY.effectiveDate} />
        </Eyebrow>
        <h1 className="h1 mb-4">{doc.title}</h1>
        <p className="mb-12" style={{ fontSize: 17, color: "var(--ink-600)" }}>
          {doc.summary}
        </p>

        <div className="flex flex-col gap-10">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="h2 mb-3" style={{ fontSize: 22 }}>
                {section.heading}
              </h2>
              <div className="flex flex-col gap-3">
                {section.paragraphs.map((p) => (
                  <p key={p} style={{ color: "var(--ink-600)" }}>
                    <WithPlaceholders text={p} />
                  </p>
                ))}
                {section.bullets && (
                  <ul className="m-0 flex list-disc flex-col gap-2 pl-5" style={{ color: "var(--ink-600)" }}>
                    {section.bullets.map((b) => (
                      <li key={b} style={{ fontSize: 15, lineHeight: 1.6 }}>
                        <WithPlaceholders text={b} />
                      </li>
                    ))}
                  </ul>
                )}
                {section.review && !LEGAL_PAGES_APPROVED && (
                  <div
                    className="rounded-md border-l-4 px-3 py-2 font-sans"
                    style={{
                      borderColor: "var(--marquee-500)",
                      background: "var(--page)",
                      color: "var(--marquee-700)",
                      fontSize: 13,
                    }}
                  >
                    <strong>For review:</strong> <WithPlaceholders text={section.review} />
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
