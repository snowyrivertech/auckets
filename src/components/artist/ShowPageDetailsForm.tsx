// ShowPageDetailsForm — the "Show page" tab on ShowAdmin (ADR-0022). Lets an
// artist member or admin fill in what fans see beyond date and venue: show
// start time, age limit, venue address and an "about this show" blurb.
// PATCHes /api/shows/[showId]/details, then refreshes the server data.
//
// Times use the browser's local zone via datetime-local, the same convention
// as ShowCreateForm. Only changed fields are sent, so saving never clobbers a
// field someone else just edited.

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { PhotoField } from "@/components/artist/PhotoField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Field } from "@/components/ui/Field";
import { TextInput } from "@/components/ui/TextInput";
import {
  AGE_RESTRICTIONS,
  AGE_RESTRICTION_LABELS,
  SHOW_DESCRIPTION_MAX,
  VENUE_ADDRESS_MAX,
  type AgeRestriction,
} from "@/lib/validators/event-details";

export type ShowPageDetailsInitial = {
  description: string;
  ageRestriction: AgeRestriction | "";
  /** ISO string, or "" when not set. */
  showStartsAt: string;
  venueAddress: string;
  venueName: string;
  /** The show's own poster (not the artist fallback), or null. */
  imageUrl: string | null;
};

// ISO → value for <input type="datetime-local"> in the browser's zone.
function toLocalInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const textareaStyle: React.CSSProperties = {
  border: "1px solid var(--border-strong)",
  background: "var(--page)",
  fontFamily: "var(--font-sans)",
  fontSize: 14,
  lineHeight: 1.55,
  padding: "10px 12px",
  borderRadius: 8,
  resize: "vertical",
};

export function ShowPageDetailsForm({
  showId,
  initial,
}: {
  showId: string;
  initial: ShowPageDetailsInitial;
}) {
  const router = useRouter();
  const [description, setDescription] = useState(initial.description);
  const [age, setAge] = useState<AgeRestriction | "">(initial.ageRestriction);
  const [showStarts, setShowStarts] = useState(toLocalInput(initial.showStartsAt));
  const [address, setAddress] = useState(initial.venueAddress);
  const [state, setState] = useState<
    { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string }
  >({ kind: "idle" });

  const initialStarts = toLocalInput(initial.showStartsAt);
  const patch: Record<string, unknown> = {};
  if (description !== initial.description) patch.description = description;
  if (age !== initial.ageRestriction) patch.ageRestriction = age === "" ? null : age;
  if (showStarts !== initialStarts)
    patch.showStartsAt = showStarts === "" ? null : new Date(showStarts).toISOString();
  if (address !== initial.venueAddress) patch.venueAddress = address;
  const dirty = Object.keys(patch).length > 0;

  async function save() {
    setState({ kind: "saving" });
    try {
      const res = await fetch(`/api/shows/${showId}/details`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setState({ kind: "error", message: body.error ?? "Couldn't save. Try again." });
        return;
      }
      setState({ kind: "saved" });
      router.refresh();
    } catch {
      setState({ kind: "error", message: "Couldn't reach the server. Try again." });
    }
  }

  return (
    <Card style={{ padding: 28 }}>
      <Eyebrow className="mb-2">What fans see</Eyebrow>
      <p className="mb-6" style={{ fontSize: 14, color: "var(--ink-500)", maxWidth: 560 }}>
        These details appear on the public show page and in link previews. Everything is
        optional; anything left blank is simply not shown.
      </p>

      <div className="mb-6">
        <PhotoField
          target="show"
          id={showId}
          initialUrl={initial.imageUrl}
          label="Poster or hero photo"
          hint="JPEG, PNG or WebP, up to 4 MB. Wide images work best. Without one, the artist's photo is used. Saves as soon as you pick it."
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field label="Show starts (if different from doors)" htmlFor="sp-show-starts">
          <TextInput
            id="sp-show-starts"
            type="datetime-local"
            value={showStarts}
            onChange={(e) => setShowStarts(e.target.value)}
          />
        </Field>

        <Field label="Age limit" htmlFor="sp-age">
          <select
            id="sp-age"
            value={age}
            onChange={(e) => setAge(e.target.value as AgeRestriction | "")}
            className="rounded-lg font-sans text-sm"
            style={{ border: "1px solid var(--border-strong)", background: "var(--page)", padding: "10px 12px" }}
          >
            <option value="">Not stated</option>
            {AGE_RESTRICTIONS.map((a) => (
              <option key={a} value={a}>
                {AGE_RESTRICTION_LABELS[a]}
              </option>
            ))}
          </select>
        </Field>

        <div className="md:col-span-2">
          <Field
            label={`Address of ${initial.venueName}`}
            hint="Shared by every show at this venue. Fans get a 'Get directions' link."
            htmlFor="sp-address"
          >
            <TextInput
              id="sp-address"
              value={address}
              maxLength={VENUE_ADDRESS_MAX}
              placeholder="120 Example St, Brooklyn, NY 11201"
              onChange={(e) => setAddress(e.target.value)}
            />
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field label="About this show" hint={`${description.length}/${SHOW_DESCRIPTION_MAX}`} htmlFor="sp-about">
            <textarea
              id="sp-about"
              rows={5}
              value={description}
              maxLength={SHOW_DESCRIPTION_MAX}
              placeholder="What makes this night special: the setlist, the room, who's opening…"
              onChange={(e) => setDescription(e.target.value)}
              style={textareaStyle}
            />
          </Field>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Button variant="brand" onClick={save} disabled={!dirty || state.kind === "saving"}>
          {state.kind === "saving" ? "Saving…" : "Save show page"}
        </Button>
        <span role="status" className="font-sans" style={{ fontSize: 13 }}>
          {state.kind === "saved" && !dirty && <span style={{ color: "var(--brand)" }}>Saved.</span>}
          {state.kind === "error" && <span style={{ color: "var(--brick-500)" }}>{state.message}</span>}
        </span>
      </div>
    </Card>
  );
}
