"use client";

// Last-resort error screen, for errors that escape every error.tsx —
// including a crash in the root layout itself. It replaces the whole
// document, so the nav, fonts and design-system CSS may not be available:
// everything here is inline, with colours mirrored from design-system.css
// and a system-font fallback. It looks like AUCKETS even when nothing
// else loaded.
//
// Forwarded to Sentry (a no-op without a DSN). error.message is never
// shown; the digest is an opaque reference for the server log.

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

const PAPER = "#F4F1E8";
const INK_900 = "#0E0F0C";
const INK_500 = "#46443B";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: PAPER,
          color: INK_900,
          fontFamily:
            '"Bricolage Grotesque", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
          textAlign: "center",
          padding: 24,
        }}
      >
        <div style={{ maxWidth: 480 }}>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 40 }}>
            AUCKETS
          </div>
          <h1 style={{ fontSize: 40, lineHeight: 1.05, fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>
            We dropped a cue.
          </h1>
          <p style={{ fontSize: 16, lineHeight: 1.5, color: INK_500, margin: "16px auto 0" }}>
            The site didn&apos;t load. Any offer you&apos;d already made is safe.
            Try again in a moment.
          </p>
          <div style={{ marginTop: 32, display: "flex", gap: 12, justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                font: "inherit",
                fontSize: 15,
                fontWeight: 600,
                padding: "12px 22px",
                borderRadius: 999,
                border: `1px solid ${INK_900}`,
                background: INK_900,
                color: PAPER,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* A plain <a>: a full page load is what we want after a layout crash. */}
            <a
              href="/"
              style={{
                fontSize: 15,
                fontWeight: 600,
                padding: "12px 22px",
                borderRadius: 999,
                border: `1px solid ${INK_900}`,
                color: INK_900,
                textDecoration: "none",
              }}
            >
              Go home
            </a>
          </div>
          {error.digest && (
            <p style={{ marginTop: 32, fontSize: 12, color: INK_500, fontFamily: "ui-monospace, monospace" }}>
              Reference: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
