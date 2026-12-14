// ArtistProfileForm — the artist's public bio, edited from the artist
// dashboard (ADR-0022). Shown on every show page as "About {artist}".
// The bio PATCHes /api/artists/[artistId]/profile; the photo uploads on its
// own through PhotoField.

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { PhotoField } from "@/components/artist/PhotoField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Field } from "@/components/ui/Field";
import { ARTIST_BIO_MAX } from "@/lib/validators/event-details";

export function ArtistProfileForm({
  artistId,
  artistName,
  initialBio,
  initialImageUrl,
}: {
  artistId: string;
  artistName: string;
  initialBio: string;
  initialImageUrl: string | null;
}) {
  const router = useRouter();
  const [bio, setBio] = useState(initialBio);
  const [saved, setSaved] = useState(initialBio);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dirty = bio !== saved;

  async function save() {
    setState("saving");
    try {
      const res = await fetch(`/api/artists/${artistId}/profile`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bio }),
      });
      if (!res.ok) {
        setState("error");
        return;
      }
      setSaved(bio);
      setState("saved");
      router.refresh();
    } catch {
      setState("error");
    }
  }

  return (
    <Card style={{ padding: 24 }}>
      <Eyebrow className="mb-2">Public profile</Eyebrow>
      <div className="mb-5">
        <PhotoField
          target="artist"
          id={artistId}
          initialUrl={initialImageUrl}
          label="Artist photo"
          hint="Used on any show without its own poster. JPEG, PNG or WebP, up to 4 MB."
          shape="square"
        />
      </div>
      <Field
        label={`About ${artistName}`}
        hint={`Shown on every show page. ${bio.length}/${ARTIST_BIO_MAX}`}
        htmlFor="artist-bio"
      >
        <textarea
          id="artist-bio"
          rows={4}
          value={bio}
          maxLength={ARTIST_BIO_MAX}
          placeholder="A few lines fans will read before they make an offer."
          onChange={(e) => setBio(e.target.value)}
          style={{
            border: "1px solid var(--border-strong)",
            background: "var(--page)",
            fontFamily: "var(--font-sans)",
            fontSize: 14,
            lineHeight: 1.55,
            padding: "10px 12px",
            borderRadius: 8,
            resize: "vertical",
          }}
        />
      </Field>
      <div className="mt-4 flex items-center gap-4">
        <Button variant="brand" size="sm" onClick={save} disabled={!dirty || state === "saving"}>
          {state === "saving" ? "Saving…" : "Save bio"}
        </Button>
        <span role="status" className="font-sans" style={{ fontSize: 13 }}>
          {state === "saved" && !dirty && <span style={{ color: "var(--brand)" }}>Saved.</span>}
          {state === "error" && (
            <span style={{ color: "var(--brick-500)" }}>Couldn&apos;t save. Try again.</span>
          )}
        </span>
      </div>
    </Card>
  );
}
