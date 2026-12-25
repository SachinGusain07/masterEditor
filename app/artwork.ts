import { z } from "zod";
const pct = z.number().min(0).max(100);
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
export const artwork = z.object({
  border: z.number().min(0).max(12),
  color: hex,
  layers: z
    .array(
      z.object({
        text: z.string().max(180),
        x: pct,
        y: pct,
        scale: pct,
        angle: z.number().min(-180).max(180),
        color: hex,
        shadow: z.boolean(),
        font: z.enum(["Sans", "Serif", "Mono", "Sticker"]),
      }),
    )
    .max(12),
});
export type Art = z.infer<typeof artwork>;
export type Layer = Art["layers"][number];
export const emptyArt: Art = { border: 0, color: "#ffffff", layers: [] };
export function drawArtwork(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  w: number,
  h: number,
  art: Art,
) {
  const unit = Math.min(w, h) / 100;
  if (art.border) {
    ctx.strokeStyle = art.color;
    ctx.lineWidth = art.border * unit * 2;
    ctx.strokeRect(0, 0, w, h);
  }
  for (const item of art.layers) {
    ctx.save();
    ctx.translate((item.x * w) / 100, (item.y * h) / 100);
    ctx.rotate((item.angle * Math.PI) / 180);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font =
      "bold " +
      item.scale * unit +
      "px " +
      {
        Sans: "Arial, sans-serif",
        Serif: "Georgia, serif",
        Mono: "monospace",
        Sticker: "sans-serif",
      }[item.font];
    ctx.fillStyle = item.color;
    if (item.shadow) {
      ctx.shadowColor = "#000b";
      ctx.shadowBlur = unit;
      ctx.shadowOffsetY = unit * 0.35;
    }
    const rows = item.text.split("\n");
    rows.forEach((row, i) =>
      ctx.fillText(
        row,
        0,
        (i - (rows.length - 1) / 2) * item.scale * unit * 1.15,
        w * 0.96,
      ),
    );
    ctx.restore();
  }
}
