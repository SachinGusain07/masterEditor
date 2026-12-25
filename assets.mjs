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
import { buildSync } from "esbuild";
buildSync({
  entryPoints: ["certificate.mjs"],
  bundle: true,
  minify: true,
  platform: "browser",
  outfile: out + "certificate.js",
});
copyFileSync(
  "node_modules/tesseract.js/dist/worker.min.js",
  out + "ocr-worker.js",
);
for (const name of readdirSync("node_modules/tesseract.js-core"))
  if (name.endsWith("lstm.wasm.js"))
    copyFileSync("node_modules/tesseract.js-core/" + name, out + name);
for (const lang of ["eng", "hin"]) {
  const name = lang + ".traineddata.gz";
  copyFileSync(
    "node_modules/@tesseract.js-data/" + lang + "/4.0.0_best_int/" + name,
    out + name,
  );
}
