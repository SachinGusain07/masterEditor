import { useEffect, useRef, useState } from "react";
import { paint, type Sheet } from "./document";
import type { Worker } from "tesseract.js";
export default function OCR({
  pages,
  page,
  show,
  tell,
  busy,
  setBusy,
}: {
  pages: Sheet[];
  page: Sheet;
  show: (s: string) => void;
  tell: (s: string) => void;
  busy: boolean;
  setBusy: (b: boolean) => void;
}) {
  const [language, choose] = useState("eng");
  const [scanning, start] = useState(false);
  const task = useRef<AbortController | null>(null);
  useEffect(() => () => task.current?.abort(), []);
  async function scan(list: Sheet[]) {
    const controller = new AbortController();
    start(true);
    task.current = controller;
    const signal = controller.signal;
    setBusy(true);
    show("");
    tell("Loading OCR on this device…");
    let worker: Worker | undefined;
    try {
      const { createWorker } = await import("tesseract.js");
      signal.throwIfAborted();
      const path = location.origin + "/runtime";
      worker = await createWorker(language, 1, {
        workerPath: path + "/ocr-worker.js",
        workerBlobURL: false,
        corePath: path,
        langPath: path,
        errorHandler: () => {},
      });
      signal.throwIfAborted();
      let text = "";
      for (const [i, s] of list.entries()) {
        tell("Reading page " + (i + 1) + " of " + list.length + "…");
        const canvas = await paint(s, Math.min(3, 2500 / Math.max(s.w, s.h)));
        signal.throwIfAborted();
        const { data } = await worker.recognize(canvas);
        canvas.width = canvas.height = 0;
        signal.throwIfAborted();
        text += (i ? "\n\n" : "") + data.text.trim();
        show(text.trim());
      }
      tell(
        text.trim()
          ? "OCR complete. Check names and numbers before saving."
          : "No text recognized. Try a clearer scan or another language.",
      );
    } catch {
      if (!signal.aborted)
        tell("OCR failed. Check the connection and try a single page.");
    } finally {
      await worker?.terminate();
      if (task.current === controller) {
        start(false);
        task.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <div className="decorate">
      <strong>Scan to text · OCR</strong>
      <label>
        Printed language
        <select
          disabled={busy}
          value={language}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="eng">English</option>
          <option value="hin">Hindi</option>
          <option value="eng+hin">English + Hindi</option>
        </select>
      </label>
      <div className="duo">
        <button disabled={busy} onClick={() => scan([page])}>
          OCR page
        </button>
        <button disabled={busy} onClick={() => scan(pages)}>
          OCR all pages
        </button>
      </div>
      {scanning && (
        <button
          onClick={() => {
            task.current?.abort();
            tell("Stopping after the current step…");
          }}
        >
          Stop OCR
        </button>
      )}
    </div>
  );
}
