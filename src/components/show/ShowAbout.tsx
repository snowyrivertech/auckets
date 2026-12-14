// ShowAbout — "About this show" and "About {artist}" on the show page
// (ADR-0022). Renders nothing when neither is set, so shows without copy
// look exactly as before. Plain text with paragraph breaks preserved; no
// markdown or HTML from the form is ever interpreted.

import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { EventDetailsView } from "@/lib/presenters";

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3">
      {text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} style={{ color: "var(--ink-600)", whiteSpace: "pre-line" }}>
            {p}
          </p>
        ))}
    </div>
  );
}

export function ShowAbout({ details }: { details: EventDetailsView }) {
  if (!details.description && !details.artistBio) return null;
  return (
    <Card style={{ padding: 28 }}>
      <div className="flex flex-col gap-8">
        {details.description && (
          <section>
            <Eyebrow className="mb-3">About this show</Eyebrow>
            <Paragraphs text={details.description} />
          </section>
        )}
        {details.artistBio && (
          <section>
            <Eyebrow className="mb-3">About {details.artistName}</Eyebrow>
            <Paragraphs text={details.artistBio} />
          </section>
        )}
      </div>
    </Card>
  );
}
