// Vercel Blob wrapper for artist/show photos (ADR-0022). The only code that
// talks to Blob, so the token stays server-side and the routes stay testable.

import { del, put } from "@vercel/blob";

import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

import { IMAGE_CONTENT_TYPES, isBlobUrl, type ImageKind } from "./validate";

export function blobConfigured(): boolean {
  return Boolean(env.BLOB_READ_WRITE_TOKEN);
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
  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error("storePhoto: BLOB_READ_WRITE_TOKEN is not set");
  const ext = kind === "jpeg" ? "jpg" : kind;
  const result = await put(`photos/${folder}/${id}.${ext}`, Buffer.from(bytes), {
    access: "public",
    addRandomSuffix: true,
    contentType: IMAGE_CONTENT_TYPES[kind],
    token,
  });
  return result.url;
}

// Best-effort removal of a replaced photo. Never throws: a leftover blob
// costs a little storage, while a failed save would cost the user's edit.
export async function removePhoto(url: string | null): Promise<void> {
  if (!url || !isBlobUrl(url) || !env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(url, { token: env.BLOB_READ_WRITE_TOKEN });
  } catch (err) {
    logger.warn({ err, url }, "removePhoto: blob delete failed");
  }
}
