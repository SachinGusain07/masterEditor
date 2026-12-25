import { artwork, drawArtwork } from "./artwork";
import { z } from "zod";
const dimensions = z.number().int().min(1).max(8192);
export const options = z
  .object({
    art: artwork.optional(),
    backdrop: z
      .object({
        file: z.instanceof(File),
        zoom: z.number().min(100).max(400),
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
      })
      .optional(),
    w: dimensions,
    h: dimensions,
    format: z.enum(["jpeg", "png", "webp"]),
    quality: z.number().min(1).max(100),
    min: z.number().nonnegative(),
    max: z.number().nonnegative(),
    fixed: z.boolean(),
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
    bg: z.string().regex(/^#[0-9a-f]{6}$/i),
    fill: z.boolean(),
  })
  .refine((o) => validPixels(o.w, o.h) && (!o.max || o.min <= o.max));
export type Options = z.infer<typeof options>;
export function validPixels(w: number, h: number) {
  return w > 0 && h > 0 && w <= 8192 && h <= 8192 && w * h <= 16000000;
}
export const bytes = (n: number, binary = false) =>
  Math.floor(n * (binary ? 1024 : 1000));
export const proportional = (n: number, a: number, b: number) =>
  Math.max(1, Math.round((n * b) / a));
export function allowed(file: Blob, formats: string[], limit: number) {
  return (
    file.size > 0 &&
    file.size <= limit &&
    formats.includes(file.type.slice(6)) &&
    file.type.startsWith("image/")
  );
}
export function crop(w: number, h: number, o: Options) {
  const sw = Math.min(w, (h * o.w) / o.h),
    sh = Math.min(h, (w * o.h) / o.w);
  return [((w - sw) * o.x) / 100, ((h - sh) * o.y) / 100, sw, sh] as const;
}
export async function render(
  bitmap: ImageBitmap,
  input: Options,
  progress: (n: number) => void,
  signal?: AbortSignal,
) {
  const o = options.parse(input);
  if (!validPixels(bitmap.width, bitmap.height))
    throw Error("Source exceeds the pixel limit.");
  const rect = crop(bitmap.width, bitmap.height, o);
  let { w, h } = o;
  const canvas =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(w, h)
      : document.createElement("canvas");
  const type = "image/" + o.format;
  const background = o.backdrop
    ? await createImageBitmap(o.backdrop.file)
    : undefined;
  try {
    for (let round = 0; round < 15; round++) {
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d") as
        CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
      if (!ctx) throw Error("Canvas unavailable.");
      if (o.fill || o.format === "jpeg") {
        ctx.fillStyle = o.bg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingQuality = "high";
      if (background && o.backdrop) {
        const { zoom, x, y } = o.backdrop;
        const scale =
          (Math.max(w / background.width, h / background.height) * zoom) / 100;
        const width = background.width * scale,
          height = background.height * scale;
        ctx.drawImage(
          background,
          ((w - width) * x) / 100,
          ((h - height) * y) / 100,
          width,
          height,
        );
      }
      ctx.drawImage(bitmap, ...rect, 0, 0, w, h);
      if (o.art) drawArtwork(ctx, w, h, o.art);
      let lo = 1,
        hi = o.quality,
        q = hi,
        best: Blob | undefined,
        small = Infinity;
      while (lo <= hi) {
        signal?.throwIfAborted();
        progress(round + 1);
        const blob = await ("convertToBlob" in canvas
          ? canvas.convertToBlob({ type, quality: q / 100 })
          : new Promise<Blob>((resolve, reject) =>
              canvas.toBlob(
                (b) => (b ? resolve(b) : reject(Error("Encoding failed"))),
                type,
                q / 100,
              ),
            ));
        if (blob.type !== type)
          throw Error("This browser cannot export that format.");
        small = Math.min(small, blob.size);
        if (!o.max || blob.size <= o.max) {
          if (blob.size >= o.min) best = blob;
          lo = q + 1;
        } else hi = q - 1;
        if (o.format === "png") break;
        q = Math.floor((lo + hi) / 2);
      }
      if (best) return { blob: best, w, h };
      if (o.fixed || !o.max || small <= o.max || w * h === 1) break;
      const scale = Math.min(0.8, Math.sqrt(o.max / small) * 0.94);
      w = Math.max(1, Math.floor(w * scale));
      h = proportional(w, o.w, o.h);
    }
    throw Error(
      "No output fits this range. Try different dimensions, quality or size limits.",
    );
  } finally {
    background?.close();
  }
}
export async function checkHeader(file: Blob) {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const tag = String.fromCharCode(...header);
  switch (file.type) {
    case "image/jpeg":
      return header[0] === 255 && header[1] === 216 && header[2] === 255;
    case "image/png":
      return tag.startsWith("\x89PNG\r\n\x1a\n");
    case "image/webp":
      return tag.startsWith("RIFF") && tag.slice(8) === "WEBP";
    default:
      return false;
  }
}
