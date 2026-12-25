import { expect, test } from "vitest";
import {
  bytes,
  allowed,
  validPixels,
  proportional,
  options,
} from "../app/engine";
import { tools, match, base } from "../app/registry";
import sitemap from "../app/sitemap";
import { generateMetadata } from "../app/[category]/[slug]/page";
test("only unique public tool paths with canonical metadata", async () => {
  expect(new Set(tools.map((t) => t.url)).size).toBe(tools.length);
  for (const t of tools) {
    expect(sitemap()).toContainEqual({ url: base + t.url });
    expect(
      await generateMetadata({
        params: Promise.resolve({ category: t.category, slug: t.id }),
      }),
    ).toMatchObject({ title: t.title, alternates: { canonical: t.url } });
  }
});
test("search by size", () =>
  expect(match("compress image to 20 KB")[0].kb).toBe(20));
test("size units", () => {
  expect(bytes(20)).toBe(20000);
  expect(bytes(20, true)).toBe(20480);
});
test("dimensions", () => {
  expect(proportional(320, 800, 600)).toBe(240);
  expect(validPixels(5000, 4000)).toBe(false);
  expect(options.safeParse({ w: -2 }).success).toBe(false);
});
test("reject invalid types and lengths", () => {
  expect(allowed(new Blob(["123"], { type: "image/png" }), ["png"], 2)).toBe(
    false,
  );
  expect(allowed(new Blob(["1"], { type: "text/plain" }), ["jpeg"], 2)).toBe(
    false,
  );
});

test("find tools by common search phrases", () => {
  expect(match("image bg remover")[0].url).toBe("/bgremover");
  expect(match("photo compressor")[0].url).toBe("/image/compressor");
});

test.each([
  ["bg", "/bgremover"],
  ["remove bg", "/bgremover"],
  ["bgremover", "/bgremover"],
  ["compress", "/image/compressor"],
  ["compress photo", "/image/compressor"],
  ["resize", "/image/resize"],
  ["20kb", "/image/compress-to-20kb"],
  ["photo editor", "/image/photo-editor"],
  ["sign pdf", "/pdf/sign"],
  ["PDF to text", "/pdf/extract-text"],
  ["rotate PDF", "/pdf/rotate"],
  ["edit pdf", "/pdf/editor"],
  ["PDF to JPG", "/pdf/pdf-to-image"],
  ["jpg to pdf", "/pdf/image-to-pdf"],
  ["make pdf", "/pdf/create"],
  ["merge pdf", "/pdf/merge"],
  ["split pdf", "/pdf/merge"],
])("routes %s to its matching tool first", (q, url) =>
  expect(match(q)[0].url).toBe(url),
);
