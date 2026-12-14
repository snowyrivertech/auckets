import { beforeEach, describe, expect, it, vi } from "vitest";

const { env, put, del } = vi.hoisted(() => ({
  env: {} as { BLOB_PHOTOS_STORE_ID?: string; BLOB_READ_WRITE_TOKEN?: string },
  put: vi.fn(),
  del: vi.fn(),
}));
vi.mock("@/lib/env", () => ({ env }));
vi.mock("@/lib/logger", () => ({ logger: { warn: vi.fn() } }));
vi.mock("@vercel/blob", () => ({
  put: (...args: unknown[]) => put(...args),
  del: (...args: unknown[]) => del(...args),
}));

import { blobAuth, blobConfigured, removePhoto, storePhoto } from "./blob";

const PHOTO_URL = "https://abc.public.blob.vercel-storage.com/photos/shows/x-1.jpg";

beforeEach(() => {
  delete env.BLOB_PHOTOS_STORE_ID;
  delete env.BLOB_READ_WRITE_TOKEN;
  put.mockReset().mockResolvedValue({ url: PHOTO_URL });
  del.mockReset().mockResolvedValue(undefined);
});

describe("blobAuth", () => {
  it("is null when nothing is configured", () => {
    expect(blobAuth()).toBeNull();
    expect(blobConfigured()).toBe(false);
  });

  it("uses the photos store id on Vercel", () => {
    env.BLOB_PHOTOS_STORE_ID = "store_photos";
    expect(blobAuth()).toEqual({ storeId: "store_photos" });
    expect(blobConfigured()).toBe(true);
  });

  it("falls back to a read-write token locally", () => {
    env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_abc";
    expect(blobAuth()).toEqual({ token: "vercel_blob_rw_abc" });
  });

  it("prefers the photos store id over a token", () => {
    env.BLOB_PHOTOS_STORE_ID = "store_photos";
    env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_abc";
    expect(blobAuth()).toEqual({ storeId: "store_photos" });
  });
});

describe("storePhoto", () => {
  it("names the photos store explicitly so another connected store can't be used", async () => {
    env.BLOB_PHOTOS_STORE_ID = "store_photos";
    const url = await storePhoto("shows", "x", new Uint8Array([1]), "jpeg");
    expect(url).toBe(PHOTO_URL);
    const [path, , opts] = put.mock.calls[0] as [string, unknown, Record<string, unknown>];
    expect(path).toBe("photos/shows/x.jpg");
    expect(opts).toMatchObject({ access: "public", storeId: "store_photos" });
    expect(opts).not.toHaveProperty("token");
  });

  it("throws when no store is configured", async () => {
    await expect(storePhoto("shows", "x", new Uint8Array([1]), "png")).rejects.toThrow();
    expect(put).not.toHaveBeenCalled();
  });
});

describe("removePhoto", () => {
  it("deletes through the photos store", async () => {
    env.BLOB_PHOTOS_STORE_ID = "store_photos";
    await removePhoto(PHOTO_URL);
    expect(del).toHaveBeenCalledWith(PHOTO_URL, { storeId: "store_photos" });
  });

  it("does nothing without a store or for a non-Blob URL", async () => {
    await removePhoto(PHOTO_URL);
    env.BLOB_PHOTOS_STORE_ID = "store_photos";
    await removePhoto("https://example.com/a.jpg");
    expect(del).not.toHaveBeenCalled();
  });

  it("never throws when the delete fails", async () => {
    env.BLOB_PHOTOS_STORE_ID = "store_photos";
    del.mockRejectedValue(new Error("boom"));
    await expect(removePhoto(PHOTO_URL)).resolves.toBeUndefined();
  });
});
