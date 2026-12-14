// EventFacts — the practical line under a show's title: doors / show time,
// age limit, and where it is with a "Get directions" link (ADR-0022). Every
// item is optional except doors; missing ones are simply left out.
// Server-rendered.

import { Clock, MapPin, Users } from "lucide-react";

import type { EventDetailsView } from "@/lib/presenters";

export function EventFacts({ details }: { details: EventDetailsView }) {
  return (
    <ul
      className="m-0 mt-4 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0 font-sans"
      style={{ fontSize: 14, color: "var(--ink-600)" }}
    >
      <li className="flex items-center gap-1.5">
        <Clock size={15} strokeWidth={1.75} aria-hidden style={{ color: "var(--ink-400)" }} />
        Doors {details.doorsTime}
        {details.showTime ? ` · Show ${details.showTime}` : ""}
      </li>
      {details.ageLabel && (
        <li className="flex items-center gap-1.5">
          <Users size={15} strokeWidth={1.75} aria-hidden style={{ color: "var(--ink-400)" }} />
          {details.ageLabel}
        </li>
      )}
      {details.venueAddress && (
        <li className="flex items-center gap-1.5">
          <MapPin size={15} strokeWidth={1.75} aria-hidden style={{ color: "var(--ink-400)" }} />
          <span>{details.venueAddress}</span>
          {details.directionsUrl && (
            <a
              href={details.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--brand)" }}
            >
              Get directions
            </a>
          )}
        </li>
      )}
    </ul>
  );
}
