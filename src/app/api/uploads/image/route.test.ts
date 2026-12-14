/** @vitest-environment node */
// Unit tests for POST/DELETE /api/uploads/image. Auth, db, repositories and
// the Blob wrapper are mocked; this covers the route's chain and, above
// all, that nothing reaches Blob or the database without the caller
// managing the target's artist and the file being a real image.

import { beforeEach, describe, expect, it, vi } from "vitest";

import { DELETE, POST } from "./route";

const authMock = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => authMock() }));
vi.mock("@/lib/db", () => ({ db: {} }));

const getShowById = vi.fn();
const getArtistById = vi.fn();
const updateShowDetails = vi.fn();
const updateArtistProfile = vi.fn();
const userCanManageArtist = vi.fn();
vi.mock("@/lib/db/repositories", () => ({
  getShowById: (...a: unknown[]) => getShowById(...a),
  getArtistById: (...a: unknown[]) => getArtistById(...a),
  updateShowDetails: (...a: unknown[]) => updateShowDetails(...a),
  updateArtistProfile: (...a: unknown[]) => updateArtistProfile(...a),
  userCanManageArtist: (...a: unknown[]) => userCanManageArtist(...a),
}));

const blobConfigured = vi.fn();
const storePhoto = vi.fn();
const removePhoto = vi.fn();
vi.mock("@/lib/images/blob", () => ({
  blobConfigured: () => blobConfigured(),
  storePhoto: (...a: unknown[]) => storePhoto(...a),
  removePhoto: (...a: unknown[]) => removePhoto(...a),
}));

const SHOW_ID = "11111111-1111-1111-1111-111111111111";
const ARTIST_ID = "22222222-2222-2222-2222-222222222222";
const OLD = "https://abc.public.blob.vercel-storage.com/photos/shows/old.jpg";
const NEW = "https://abc.public.blob.vercel-storage.com/photos/shows/new.jpg";
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

function upload(fields: Record<string, string>, bytes?: Uint8Array): Request {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  if (bytes) form.set("file", new Blob([bytes.slice().buffer as ArrayBuffer]), "photo.jpg");
  return new Request("http://test/api/uploads/image", { method: "POST", body: form });
}

beforeEach(() => {
  vi.clearAllMocks();
  authMock.mockResolvedValue({ userId: "user_1" });
  getShowById.mockResolvedValue({ id: SHOW_ID, artistId: ARTIST_ID, imageUrl: OLD });
  getArtistById.mockResolvedValue({ id: ARTIST_ID, imageUrl: null });
  userCanManageArtist.mockResolvedValue(true);
  blobConfigured.mockReturnValue(true);
  storePhoto.mockResolvedValue(NEW);
});

describe("POST /api/uploads/image", () => {
  it("401s when signed out", async () => {
    authMock.mockResolvedValue({ userId: null });
    expect((await POST(upload({ target: "show", id: SHOW_ID }, JPEG))).status).toBe(401);
  });

  it("400s on a bad target, id or missing file", async () => {
    expect((await POST(upload({ target: "venue", id: SHOW_ID }, JPEG))).status).toBe(400);
    expect((await POST(upload({ target: "show", id: "nope" }, JPEG))).status).toBe(400);
    expect((await POST(upload({ target: "show", id: SHOW_ID }))).status).toBe(400);
    expect(storePhoto).not.toHaveBeenCalled();
  });

  it("404s when the caller can't manage the show's artist", async () => {
    userCanManageArtist.mockResolvedValue(false);
    expect((await POST(upload({ target: "show", id: SHOW_ID }, JPEG))).status).toBe(404);
    expect(userCanManageArtist).toHaveBeenCalledWith({}, "user_1", ARTIST_ID);
    expect(storePhoto).not.toHaveBeenCalled();
  });

  it("503s when Blob isn't configured", async () => {
    blobConfigured.mockReturnValue(false);
    expect((await POST(upload({ target: "show", id: SHOW_ID }, JPEG))).status).toBe(503);
  });

  it("refuses a file that isn't really an image, whatever its name", async () => {
    const svg = new TextEncoder().encode("<svg><script/></svg>");
    const res = await POST(upload({ target: "show", id: SHOW_ID }, svg));
    expect(res.status).toBe(400);
    expect(storePhoto).not.toHaveBeenCalled();
  });

  it("stores the photo, saves its URL and removes the old one", async () => {
    const res = await POST(upload({ target: "show", id: SHOW_ID }, JPEG));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: NEW });
    expect(storePhoto).toHaveBeenCalledWith("shows", SHOW_ID, expect.any(Uint8Array), "jpeg");
    expect(updateShowDetails).toHaveBeenCalledWith({}, SHOW_ID, { imageUrl: NEW });
    expect(removePhoto).toHaveBeenCalledWith(OLD);
  });

  it("writes an artist photo to the artist", async () => {
    await POST(upload({ target: "artist", id: ARTIST_ID }, JPEG));
    expect(updateArtistProfile).toHaveBeenCalledWith({}, ARTIST_ID, { imageUrl: NEW });
    expect(updateShowDetails).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/uploads/image", () => {
  function del(body: unknown): Request {
    return new Request("http://test/api/uploads/image", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  it("clears the photo and deletes the blob for a manager", async () => {
    const res = await DELETE(del({ target: "show", id: SHOW_ID }));
    expect(res.status).toBe(200);
    expect(updateShowDetails).toHaveBeenCalledWith({}, SHOW_ID, { imageUrl: null });
    expect(removePhoto).toHaveBeenCalledWith(OLD);
  });

  it("404s for a non-manager and touches nothing", async () => {
    userCanManageArtist.mockResolvedValue(false);
    expect((await DELETE(del({ target: "show", id: SHOW_ID }))).status).toBe(404);
    expect(updateShowDetails).not.toHaveBeenCalled();
    expect(removePhoto).not.toHaveBeenCalled();
  });
});
