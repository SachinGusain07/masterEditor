import { offerDownload } from "./download";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { checkHeader, validPixels } from "./engine";
export type Item = {
  x: number;
  y: number;
  size: number;
  color: string;
  text: string;
  font: string;
  cover?: { x: number; y: number; w: number; h: number };
  paper: string;
  picture?: HTMLImageElement;
};
export type Sheet = {
  turn?: number;
  w: number;
  h: number;
  items: Item[];
  pdf?: PDFDocumentProxy;
  file?: File;
  num?: number;
  image?: HTMLImageElement;
};
export const fonts = ["Helvetica", "Helvetica-Bold", "Times-Roman", "Courier"];
export const fresh = (w = 595, h = 842): Sheet => ({ w, h, items: [] });
export function line(text: string, x = 40, y = 64, size = 18): Item {
  return {
    text,
    x,
    y,
    size,
    font: fonts[0],
    color: "#162039",
    paper: "#ffffff",
  };
}
export async function picture(file: File) {
  if (file.size > 20000000 || !(await checkHeader(file)))
    throw Error("Use a JPEG, WebP or PNG under 20 MB.");
  const img = new Image();
  img.src = URL.createObjectURL(file);
  try {
    await img.decode();
    if (!validPixels(img.width, img.height))
      throw Error("Image exceeds 16 MP or 8192 px.");
    return img;
  } finally {
    URL.revokeObjectURL(img.src);
  }
}
export async function readSheets(files: File[], blank: Sheet) {
  const sheets: Sheet[] = [];
  if (files.length > 100 || files.reduce((n, f) => n + f.size, 0) > 50000000)
    throw Error("Choose up to 100 files and 50 MB at a time.");
  for (const file of files) {
    if (
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")
    ) {
      const lib = await import("pdfjs-dist");
      lib.GlobalWorkerOptions.workerSrc = "/runtime/pdf.worker.min.mjs";
      const pdf = await lib.getDocument({
        data: await file.arrayBuffer(),
        maxImageSize: 16000000,
        useSystemFonts: true,
      }).promise;
      if (pdf.numPages + sheets.length > 100)
        throw Error("Limit 100 pages per document.");
      for (let num = 1; num <= pdf.numPages; num++) {
        const page = await pdf.getPage(num);
        const { width, height } = page.getViewport({ scale: 1 });
        sheets.push({ ...fresh(width, height), file, pdf, num });
      }
    } else sheets.push({ ...blank, image: await picture(file) });
  }
  return sheets;
}
export async function lines(s: Sheet) {
  if (!s.pdf) return [];
  const page = await s.pdf.getPage(s.num!),
    v = page.getViewport({ scale: 1 });
  if (v.rotation) return [];
  return (await page.getTextContent()).items.flatMap((item) => {
    if (
      !("str" in item) ||
      !item.str.trim() ||
      Math.abs(item.transform[1]) > 0.01
    )
      return [];
    const [x, y] = v.convertToViewportPoint(
        item.transform[4],
        item.transform[5],
      ),
      size = item.height * v.scale;
    return [
      {
        ...line(item.str, x, y, size),
        cover: {
          x: x - 1,
          y: y - size,
          w: item.width * v.scale + 2,
          h: size * 1.27,
        },
      },
    ];
  });
}
export async function paint(s: Sheet, scale: number, base = false) {
  const canvas = document.createElement("canvas");
  if (!validPixels(Math.ceil(s.w * scale), Math.ceil(s.h * scale)))
    throw Error("Page too large. Reduce export scale.");
  canvas.width = Math.ceil(s.w * scale);
  canvas.height = Math.ceil(s.h * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (s.pdf) {
    const page = await s.pdf.getPage(s.num!);
    await page.render({ canvas, viewport: page.getViewport({ scale }) })
      .promise;
  }
  ctx.scale(scale, scale);
  if (s.image) {
    const i = s.image,
      r = Math.min(s.w / i.width, s.h / i.height);
    ctx.drawImage(
      i,
      (s.w - r * i.width) / 2,
      (s.h - r * i.height) / 2,
      r * i.width,
      r * i.height,
    );
  }
  for (const { cover, paper } of s.items)
    if (cover) {
      ctx.fillStyle = paper;
      ctx.fillRect(cover.x, cover.y, cover.w, cover.h);
    }
  for (const i of s.items) {
    if (i.picture) {
      ctx.drawImage(
        i.picture,
        i.x,
        i.y,
        i.size,
        (i.size * i.picture.height) / i.picture.width,
      );
      continue;
    }
    if (base) continue;
    ctx.fillStyle = i.color;
    ctx.font =
      (i.font.includes("Bold") ? "bold " : "") +
      i.size +
      "px " +
      (i.font === "Courier"
        ? "monospace"
        : i.font === "Times-Roman"
          ? "serif"
          : "Arial");
    i.text
      .split("\n")
      .forEach((row, j) => ctx.fillText(row, i.x, i.y + j * i.size * 1.25));
  }
  if (s.turn && !base) {
    const dest = document.createElement("canvas");
    dest.width = s.turn === 180 ? canvas.width : canvas.height;
    dest.height = s.turn === 180 ? canvas.height : canvas.width;
    const c = dest.getContext("2d")!;
    c.translate(dest.width / 2, dest.height / 2);
    c.rotate((s.turn * Math.PI) / 180);
    c.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    return dest;
  }
  return canvas;
}
export function encode(c: HTMLCanvasElement, type: string) {
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Image encoding failed"))),
      type,
      0.94,
    ),
  );
}
export async function build(sheets: Sheet[]) {
  const { PDFDocument, rgb, degrees } = await import("pdf-lib"),
    doc = await PDFDocument.create();
  const sources = new Map<File, import("pdf-lib").PDFDocument>();
  for (const s of sheets) {
    if (s.file && !s.items.length) {
      if (!sources.has(s.file))
        sources.set(s.file, await PDFDocument.load(await s.file.arrayBuffer()));
      const [page] = await doc.copyPages(sources.get(s.file)!, [s.num! - 1]);
      if (s.turn)
        page.setRotation(degrees((page.getRotation().angle + s.turn) % 360));
      doc.addPage(page);
      continue;
    }
    const page = doc.addPage([s.w, s.h]);
    if (s.turn) page.setRotation(degrees(s.turn));
    if (s.image || s.pdf || s.items.some((i) => i.picture)) {
      const bg = await paint(s, Math.min(2, 3200 / Math.max(s.w, s.h)), true);
      page.drawImage(
        await doc.embedPng(await (await encode(bg, "image/png")).arrayBuffer()),
        { width: s.w, height: s.h },
      );
    }
    for (const i of s.items)
      if (!i.picture && i.text) {
        const font = await doc.embedFont(i.font),
          [r, g, b] = [1, 3, 5].map(
            (k) => parseInt(i.color.slice(k, k + 2), 16) / 255,
          );
        page.drawText(i.text, {
          font,
          x: i.x,
          y: s.h - i.y,
          size: i.size,
          lineHeight: i.size * 1.25,
          color: rgb(r, g, b),
        });
      }
  }
  return new Blob([new Uint8Array(await doc.save())], {
    type: "application/pdf",
  });
}
export function save(blob: Blob, name: string) {
  offerDownload({ url: URL.createObjectURL(blob), name, owned: true });
}
