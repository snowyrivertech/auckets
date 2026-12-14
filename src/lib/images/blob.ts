// Vercel Blob wrapper for artist/show photos (ADR-0022). The only code that
// talks to Blob, so credentials stay server-side and the routes stay testable.

import { del, put } from "@vercel/blob";

import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

import { IMAGE_CONTENT_TYPES, isBlobUrl, type ImageKind } from "./validate";

// How we reach the photos store. On Vercel: the store id, with @vercel/blob
// picking up the per-request OIDC token itself (no long-lived secret). We
// always pass the id explicitly so the call can't fall through to some other
// store the project has connected under the generic BLOB_STORE_ID. Locally:
// a read-write token, which names its own store.
type BlobAuth = { storeId: string } | { token: string };

export function blobAuth(): BlobAuth | null {
  if (env.BLOB_PHOTOS_STORE_ID) return { storeId: env.BLOB_PHOTOS_STORE_ID };
  if (env.BLOB_READ_WRITE_TOKEN) return { token: env.BLOB_READ_WRITE_TOKEN };
  return null;
}

export function blobConfigured(): boolean {
  return blobAuth() !== null;
}

// Stores a checked image under photos/{folder}/{id}-<random>.{ext} and
// returns its public URL. The random suffix means a new upload never reuses
// a cached URL.
export async function storePhoto(
  folder: "shows" | "artists",
  id: string,
  bytes: Uint8Array,
  kind: ImageKind,
): Promise<string> {
  const auth = blobAuth();
  if (!auth) throw new Error("storePhoto: no Blob store is configured");
  const ext = kind === "jpeg" ? "jpg" : kind;
  const result = await put(`photos/${folder}/${id}.${ext}`, Buffer.from(bytes), {
    access: "public",
    addRandomSuffix: true,
    contentType: IMAGE_CONTENT_TYPES[kind],
    ...auth,
  });
  return result.url;
}

// Best-effort removal of a replaced photo. Never throws: a leftover blob
// costs a little storage, while a failed save would cost the user's edit.
export async function removePhoto(url: string | null): Promise<void> {
  const auth = blobAuth();
  if (!url || !isBlobUrl(url) || !auth) return;
  try {
    await del(url, auth);
  } catch (err) {
    logger.warn({ err, url }, "removePhoto: blob delete failed");
  }
}
