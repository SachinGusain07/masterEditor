import { mkdirSync, copyFileSync, readdirSync } from "node:fs";
const out = "public/runtime/";
mkdirSync(out, { recursive: true });
const dir = "node_modules/@mediapipe/selfie_segmentation/";
for (const name of readdirSync(dir))
  if (name.startsWith("selfie_segmentation"))
    copyFileSync(dir + name, out + name);
copyFileSync(
  "node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  out + "pdf.worker.min.mjs",
);
