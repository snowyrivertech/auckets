// Checks an uploaded photo before it goes to Vercel Blob (ADR-0022).
//
// We trust the file's bytes, not its name or the browser's Content-Type:
// the first bytes must be a JPEG, PNG or WebP signature. SVG and GIF are
// refused outright: SVG can carry script, and neither suits a poster.
// The size cap keeps us under Vercel's 4.5 MB function body limit.

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export type ImageKind = "jpeg" | "png" | "webp";

export const IMAGE_CONTENT_TYPES: Record<ImageKind, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function sniffImageKind(bytes: Uint8Array): ImageKind | null {
  const b = (i: number) => bytes[i];
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "jpeg";
  if (
    b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47 &&
    b(4) === 0x0d && b(5) === 0x0a && b(6) === 0x1a && b(7) === 0x0a
  ) {
    return "png";
  }
  // RIFF....WEBP
  if (
    b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 &&
    b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50
  ) {
    return "webp";
  }
  return null;
}

export type ImageCheck =
  | { ok: true; kind: ImageKind }
  | { ok: false; reason: "empty" | "too_large" | "not_an_image" };

export function checkImage(bytes: Uint8Array): ImageCheck {
  if (bytes.byteLength === 0) return { ok: false, reason: "empty" };
  if (bytes.byteLength > MAX_IMAGE_BYTES) return { ok: false, reason: "too_large" };
  const kind = sniffImageKind(bytes);
  return kind ? { ok: true, kind } : { ok: false, reason: "not_an_image" };
}

// True only for URLs on Vercel Blob's public host. Used before deleting an
// old photo, so we never try to delete something that isn't ours.
export function isBlobUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
