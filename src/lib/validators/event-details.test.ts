import { describe, expect, it } from "vitest";

import {
  ArtistProfilePatchSchema,
  SHOW_DESCRIPTION_MAX,
  ShowDetailsPatchSchema,
} from "./event-details";

describe("ShowDetailsPatchSchema", () => {
  it("trims text and turns an empty string into null (clear)", () => {
    const r = ShowDetailsPatchSchema.parse({ description: "  Hi  ", venueAddress: "   " });
    expect(r).toEqual({ description: "Hi", venueAddress: null });
  });

  it("leaves omitted fields out, so a PATCH only touches what it sends", () => {
    expect(ShowDetailsPatchSchema.parse({ ageRestriction: "21_plus" })).toEqual({
      ageRestriction: "21_plus",
    });
  });

  it("rejects unknown age values, overlong text and unknown keys", () => {
    expect(ShowDetailsPatchSchema.safeParse({ ageRestriction: "16_plus" }).success).toBe(false);
    expect(
      ShowDetailsPatchSchema.safeParse({ description: "x".repeat(SHOW_DESCRIPTION_MAX + 1) }).success,
    ).toBe(false);
    expect(ShowDetailsPatchSchema.safeParse({ status: "open" }).success).toBe(false);
  });

  it("coerces showStartsAt and allows clearing it", () => {
    const r = ShowDetailsPatchSchema.parse({ showStartsAt: "2027-01-10T02:30:00Z" });
    expect(r.showStartsAt).toBeInstanceOf(Date);
    expect(ShowDetailsPatchSchema.parse({ showStartsAt: null })).toEqual({ showStartsAt: null });
  });
});

describe("ArtistProfilePatchSchema", () => {
  it("accepts a bio and refuses other fields", () => {
    expect(ArtistProfilePatchSchema.parse({ bio: "Songwriter." })).toEqual({ bio: "Songwriter." });
    expect(ArtistProfilePatchSchema.safeParse({ name: "x" }).success).toBe(false);
  });
});
