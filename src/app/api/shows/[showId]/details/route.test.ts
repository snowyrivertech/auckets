/** @vitest-environment node */
// Unit tests for PATCH /api/shows/[showId]/details. Auth, db and repositories
// are mocked so this covers the route's own chain: auth → validate →
// manage-rights → doors/show-time check → which repo writes happen.

import { beforeEach, describe, expect, it, vi } from "vitest";

import { PATCH } from "./route";

const authMock = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => authMock() }));
vi.mock("@/lib/db", () => ({ db: {} }));

const getShowById = vi.fn();
const updateShowDetails = vi.fn();
const updateVenueAddress = vi.fn();
const userCanManageArtist = vi.fn();
vi.mock("@/lib/db/repositories", () => ({
  getShowById: (...a: unknown[]) => getShowById(...a),
  updateShowDetails: (...a: unknown[]) => updateShowDetails(...a),
  updateVenueAddress: (...a: unknown[]) => updateVenueAddress(...a),
  userCanManageArtist: (...a: unknown[]) => userCanManageArtist(...a),
}));

const SHOW_ID = "11111111-1111-1111-1111-111111111111";
const DOORS = new Date("2027-01-11T00:30:00Z");
const params = { params: { showId: SHOW_ID } };

function req(body: unknown): Request {
  return new Request("http://test/api/shows/x/details", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  authMock.mockResolvedValue({ userId: "user_1" });
  getShowById.mockResolvedValue({ id: SHOW_ID, artistId: "a1", venueId: "v1", doorsAt: DOORS });
  userCanManageArtist.mockResolvedValue(true);
});

describe("PATCH /api/shows/[showId]/details", () => {
  it("401s when signed out", async () => {
    authMock.mockResolvedValue({ userId: null });
    expect((await PATCH(req({}), params)).status).toBe(401);
  });

  it("400s on a bad body, before loading the show", async () => {
    expect((await PATCH(req("{nope"), params)).status).toBe(400);
    expect((await PATCH(req({ ageRestriction: "16_plus" }), params)).status).toBe(400);
    expect((await PATCH(req({ status: "open" }), params)).status).toBe(400);
    expect(getShowById).not.toHaveBeenCalled();
  });

  it("404s for someone who can't manage the show's artist, and writes nothing", async () => {
    userCanManageArtist.mockResolvedValue(false);
    expect((await PATCH(req({ description: "x" }), params)).status).toBe(404);
    expect(updateShowDetails).not.toHaveBeenCalled();
  });

  it("rejects a show time before doors or more than 12h after", async () => {
    const before = new Date(DOORS.getTime() - 60_000).toISOString();
    const late = new Date(DOORS.getTime() + 13 * 3_600_000).toISOString();
    expect((await PATCH(req({ showStartsAt: before }), params)).status).toBe(400);
    expect((await PATCH(req({ showStartsAt: late }), params)).status).toBe(400);
    expect(updateShowDetails).not.toHaveBeenCalled();
  });

  it("writes show fields to the show and the address to the venue", async () => {
    const res = await PATCH(
      req({ description: " About ", ageRestriction: "21_plus", venueAddress: "120 Example St" }),
      params,
    );
    expect(res.status).toBe(200);
    expect(updateShowDetails).toHaveBeenCalledWith({}, SHOW_ID, {
      description: "About",
      ageRestriction: "21_plus",
    });
    expect(updateVenueAddress).toHaveBeenCalledWith({}, "v1", "120 Example St");
  });

  it("leaves the venue alone when no address is sent", async () => {
    await PATCH(req({ description: "x" }), params);
    expect(updateVenueAddress).not.toHaveBeenCalled();
  });
});
