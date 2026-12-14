import { describe, expect, it } from "vitest";

import { presentEventDetails } from "./event-details";

const base = {
  doorsAt: new Date("2027-01-11T00:30:00Z"), // 7:30pm New York
  showStartsAt: null,
  ageRestriction: null,
  description: null,
  imageUrl: null,
  artist: { name: "Citizen Cope", bio: null, imageUrl: null },
  venue: { name: "Cope's place", address: null, city: "Brooklyn, NY" },
};
const TZ = "America/New_York";

describe("presentEventDetails", () => {
  it("leaves every optional line null when nothing is set", () => {
    const v = presentEventDetails(base, TZ);
    expect(v.doorsTime).toBe("7:30pm");
    expect(v).toMatchObject({
      showTime: null,
      ageLabel: null,
      venueAddress: null,
      directionsUrl: null,
      description: null,
      artistBio: null,
      imageUrl: null,
    });
  });

  it("formats show time and age, and builds a directions link from the address", () => {
    const v = presentEventDetails(
      {
        ...base,
        showStartsAt: new Date("2027-01-11T01:30:00Z"),
        ageRestriction: "21_plus",
        venue: { ...base.venue, address: "120 Example St" },
      },
      TZ,
    );
    expect(v.showTime).toBe("8:30pm");
    expect(v.ageLabel).toBe("21+");
    expect(v.directionsUrl).toBe(
      "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent("Cope's place, 120 Example St, Brooklyn, NY"),
    );
  });

  it("doesn't repeat the city when the address already includes it", () => {
    const v = presentEventDetails(
      { ...base, venue: { ...base.venue, address: "120 Example St, Brooklyn, NY 11211" } },
      TZ,
    );
    expect(v.directionsUrl).toBe(
      "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent("Cope's place, 120 Example St, Brooklyn, NY 11211"),
    );
  });

  it("ignores an unknown age value rather than showing it raw", () => {
    expect(presentEventDetails({ ...base, ageRestriction: "16_plus" }, TZ).ageLabel).toBeNull();
  });

  it("prefers the show poster, then the artist photo", () => {
    const artistOnly = { ...base, artist: { ...base.artist, imageUrl: "https://x/artist.jpg" } };
    expect(presentEventDetails(artistOnly, TZ).imageUrl).toBe("https://x/artist.jpg");
    expect(
      presentEventDetails({ ...artistOnly, imageUrl: "https://x/poster.jpg" }, TZ).imageUrl,
    ).toBe("https://x/poster.jpg");
  });
});
