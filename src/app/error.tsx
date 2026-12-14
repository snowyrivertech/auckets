"use client";

// Branded error screen for any page that throws while rendering (batch 3).
// Before this, a server hiccup (a paused database, a timeout) dropped
// people onto Next's bare white "Application error" page, the least
// trustworthy thing a ticketing site can show. This renders inside the
// root layout, so the nav and footer stay put and it reads as part of the
// site: what happened in one plain line, a "Try again" that re-renders
// the segment, and a way out.
//
// We never show error.message: on the server it can carry internals, and
// Next replaces it in production anyway. The digest is Next's opaque id
// for the server-side log line, shown as a reference people can quote.
// The error is forwarded to Sentry (a no-op without a DSN).

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";

export default function ErrorPage({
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
    <main
      className="flex min-h-[calc(100vh-57px)] items-center"
      style={{ background: "var(--paper)" }}
    >
      <div className="mx-auto w-full max-w-[640px] px-4 py-16 text-center md:px-8">
        <Eyebrow className="mb-3">Something went wrong</Eyebrow>
        <h1 className="display-2" style={{ fontSize: "clamp(2rem, 7vw, 3.5rem)" }}>
          We dropped a cue.
        </h1>
        <p
          className="mx-auto mt-4 font-sans text-[15px]"
          style={{ color: "var(--fg-muted)", maxWidth: 440 }}
        >
          This page didn&apos;t load. Any offer you&apos;d already made is
          safe on our side. Try again in a moment.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button variant="primary" onClick={() => reset()}>
            Try again
          </Button>
          <Link href="/" className="border-0 no-underline">
            <Button variant="secondary">Go home</Button>
          </Link>
        </div>
        {error.digest && (
          <p className="mt-8 font-mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>
            Reference: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
