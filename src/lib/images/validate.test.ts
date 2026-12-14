import { describe, expect, it } from "vitest";

import { MAX_IMAGE_BYTES, checkImage, isBlobUrl, sniffImageKind } from "./validate";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]);
const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>');
const gif = new TextEncoder().encode("GIF89a....");

describe("sniffImageKind", () => {
  it("recognises JPEG, PNG and WebP by their bytes", () => {
    expect(sniffImageKind(jpeg)).toBe("jpeg");
    expect(sniffImageKind(png)).toBe("png");
    expect(sniffImageKind(webp)).toBe("webp");
  });

  it("refuses SVG, GIF and anything else", () => {
    expect(sniffImageKind(svg)).toBeNull();
    expect(sniffImageKind(gif)).toBeNull();
    expect(sniffImageKind(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});

describe("checkImage", () => {
  it("rejects empty and oversized files", () => {
    expect(checkImage(new Uint8Array())).toEqual({ ok: false, reason: "empty" });
    const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
    big.set(jpeg);
    expect(checkImage(big)).toEqual({ ok: false, reason: "too_large" });
  });

  it("accepts a real image under the cap", () => {
    expect(checkImage(png)).toEqual({ ok: true, kind: "png" });
  });
});

describe("isBlobUrl", () => {
  it("only matches https URLs on the public Blob host", () => {
    expect(isBlobUrl("https://abc.public.blob.vercel-storage.com/shows/x.jpg")).toBe(true);
    expect(isBlobUrl("http://abc.public.blob.vercel-storage.com/x.jpg")).toBe(false);
    expect(isBlobUrl("https://evil.example/public.blob.vercel-storage.com.jpg")).toBe(false);
    expect(isBlobUrl("not a url")).toBe(false);
  });
});
