// PhotoField — pick, preview, replace or remove a show poster / artist photo
// (ADR-0022). Uploads straight away on pick (POST /api/uploads/image), so
// it's independent of the surrounding form's Save button. The server does
// the real checks (file bytes, size, permission); the client checks here are
// only for a faster, friendlier error.

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/Button";

const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp";

type Props = {
  target: "show" | "artist";
  id: string;
  initialUrl: string | null;
  label: string;
  hint: string;
  /** Preview box shape: wide for posters, square for artist photos. */
  shape?: "wide" | "square";
};

export function PhotoField({ target, id, initialUrl, label, hint, shape = "wide" }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    if (file.size > MAX_BYTES) {
      setError("Photos must be 4 MB or smaller.");
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.set("target", target);
      form.set("id", id);
      form.set("file", file);
      const res = await fetch("/api/uploads/image", { method: "POST", body: form });
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        setError(body.error ?? "Couldn't upload that photo. Try again.");
        return;
      }
      setUrl(body.url);
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/uploads/image", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target, id }),
      });
      if (!res.ok) {
        setError("Couldn't remove the photo. Try again.");
        return;
      }
      setUrl(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const box =
    shape === "wide"
      ? { width: "100%", maxWidth: 420, aspectRatio: "16 / 9" }
      : { width: 140, aspectRatio: "1 / 1" };

  return (
    <div className="flex flex-col gap-2">
      <span className="font-sans text-xs font-medium" style={{ color: "var(--fg-subtle)" }}>
        {label}
      </span>
      <div
        className="relative overflow-hidden rounded-lg"
        style={{ ...box, background: "var(--paper-2)", border: "1px solid var(--border)" }}
      >
        {url ? (
          <Image src={url} alt="" fill sizes="420px" style={{ objectFit: "cover" }} />
        ) : (
          <div
            className="flex h-full items-center justify-center font-sans text-xs"
            style={{ color: "var(--fg-subtle)" }}
          >
            No photo yet
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
          }}
        />
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? "Working…" : url ? "Replace photo" : "Upload photo"}
        </Button>
        {url && !busy && (
          <Button size="sm" variant="ghost" onClick={remove}>
            Remove
          </Button>
        )}
      </div>
      <span className="font-sans text-xs" style={{ color: error ? "var(--brick-500)" : "var(--fg-faint)" }} role={error ? "alert" : undefined}>
        {error ?? hint}
      </span>
    </div>
  );
}
