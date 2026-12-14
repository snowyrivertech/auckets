// Site footer — on every page, from the root layout. Carries the policy
// links and support contact a payments business is expected to show (and
// Stripe asks to see), so trust signals aren't confined to the landing page.
//
// Server component, no client JS. Hidden on the /unlock gate screen by the
// same :has() rule that hides the header (globals.css).

import Link from "next/link";

import { COMPANY } from "@/lib/legal/company";

const LINKS = [
  { href: "/shows", label: "Shows" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Payments & refunds" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer
      style={{
        background: "var(--ink-900)",
        color: "var(--ink-300)",
        borderTop: "1px solid var(--ink-700)",
      }}
    >
      <div
        className="mx-auto flex flex-col gap-8 px-5 py-12 md:flex-row md:items-start md:justify-between md:px-8"
        style={{ maxWidth: 1080 }}
      >
        <div className="flex flex-col gap-2">
          <span className="wordmark" style={{ fontSize: 18, color: "var(--paper)" }}>
            AUCKETS
          </span>
          <span className="font-sans" style={{ fontSize: 13, maxWidth: 280, color: "var(--ink-300)" }}>
            Fair seats for live music. No auctions, no countdowns, no fees on top.
          </span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 font-sans" style={{ fontSize: 13 }}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="quiet" style={{ color: "var(--ink-200)" }}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-1 font-sans md:items-end" style={{ fontSize: 12 }}>
          <span>
            Help:{" "}
            <a href={`mailto:${COMPANY.supportEmail}`} className="quiet" style={{ color: "var(--ink-200)" }}>
              {COMPANY.supportEmail}
            </a>
          </span>
          <span>
            © {year} {COMPANY.legalName}
          </span>
        </div>
      </div>
    </footer>
  );
}
