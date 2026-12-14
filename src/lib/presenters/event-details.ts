// Event details for the fan show page (ADR-0022): the practical facts a fan
// expects next to the date — times, age limit, where it is and how to get
// there — plus the "about" copy. Pure: takes raw rows, returns display data.
//
// Everything is optional upstream, so every field here can be null and the
// UI simply leaves that line out. Nothing is invented: no address → no
// directions link (we don't guess one from the venue name).

import { AGE_RESTRICTION_LABELS, isAgeRestriction } from "@/lib/validators/event-details";

import { formatClock } from "./format";

export type EventDetailsView = {
  doorsTime: string;
  showTime: string | null;
  ageLabel: string | null;
  venueName: string;
  venueAddress: string | null;
  /** Google Maps search link for the address; null without an address. */
  directionsUrl: string | null;
  description: string | null;
  artistName: string;
  artistBio: string | null;
  /** Show poster, else the artist's photo, else null (typographic hero). */
  imageUrl: string | null;
};

type Input = {
  doorsAt: Date;
  showStartsAt: Date | null;
  ageRestriction: string | null;
  description: string | null;
  imageUrl: string | null;
  artist: { name: string; bio: string | null; imageUrl: string | null };
  venue: { name: string; address: string | null; city: string | null };
};

export function presentEventDetails(show: Input, tz: string): EventDetailsView {
  const address = show.venue.address;
  // Name + address + city makes the maps search land on the building even
  // when the street address alone is ambiguous. Skip the city when the
  // address already spells it out, so the query doesn't say it twice.
  const city = show.venue.city;
  const cityInAddress = !!address && !!city && address.toLowerCase().includes(city.toLowerCase());
  const query = address
    ? [show.venue.name, address, cityInAddress ? null : city].filter(Boolean).join(", ")
    : null;
  return {
    doorsTime: formatClock(show.doorsAt, tz),
    showTime: show.showStartsAt ? formatClock(show.showStartsAt, tz) : null,
    ageLabel: isAgeRestriction(show.ageRestriction)
      ? AGE_RESTRICTION_LABELS[show.ageRestriction]
      : null,
    venueName: show.venue.name,
    venueAddress: address,
    directionsUrl: query
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
      : null,
    description: show.description,
    artistName: show.artist.name,
    artistBio: show.artist.bio,
    imageUrl: show.imageUrl ?? show.artist.imageUrl ?? null,
  };
}
