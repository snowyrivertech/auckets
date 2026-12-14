// Validation for the public "event details" fields (ADR-0022): what a fan
// sees about a show beyond date and venue. Shared by the PATCH routes and
// the artist-side forms so both enforce the same limits.
//
// Every field is optional in a PATCH (omit = leave unchanged) and nullable
// (null = clear it). Strings are trimmed; an empty string clears the field.

import { z } from "zod";

export const AGE_RESTRICTIONS = ["all_ages", "18_plus", "21_plus"] as const;
export type AgeRestriction = (typeof AGE_RESTRICTIONS)[number];

export const AGE_RESTRICTION_LABELS: Record<AgeRestriction, string> = {
  all_ages: "All ages",
  "18_plus": "18+",
  "21_plus": "21+",
};

export function isAgeRestriction(v: unknown): v is AgeRestriction {
  return typeof v === "string" && (AGE_RESTRICTIONS as readonly string[]).includes(v);
}

export const SHOW_DESCRIPTION_MAX = 1000;
export const ARTIST_BIO_MAX = 1500;
export const VENUE_ADDRESS_MAX = 200;

// Trimmed text; "" becomes null so a cleared textarea clears the column.
const clearableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => (s === "" ? null : s))
    .nullable()
    .optional();

export const ShowDetailsPatchSchema = z
  .object({
    description: clearableText(SHOW_DESCRIPTION_MAX),
    ageRestriction: z.enum(AGE_RESTRICTIONS).nullable().optional(),
    showStartsAt: z.coerce.date().nullable().optional(),
    // Lives on the venue, so it changes every show at that venue.
    venueAddress: clearableText(VENUE_ADDRESS_MAX),
  })
  .strict();
export type ShowDetailsPatch = z.infer<typeof ShowDetailsPatchSchema>;

export const ArtistProfilePatchSchema = z
  .object({
    bio: clearableText(ARTIST_BIO_MAX),
  })
  .strict();
export type ArtistProfilePatch = z.infer<typeof ArtistProfilePatchSchema>;
