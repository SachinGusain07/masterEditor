import { render, Options } from "./engine";
export async function processImage(
  file: File,
  settings: Options,
  progress: (n: number) => void,
  signal: AbortSignal,
) {
  const bitmap = await createImageBitmap(file);
  try {
    signal.throwIfAborted();
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
      return await render(bitmap, settings, progress, signal);
    return await new Promise<Awaited<ReturnType<typeof render>>>(
      (resolve, reject) => {
        const worker = new Worker(
          new URL("./image.worker.ts", import.meta.url),
        );
        const stop = () => {
          worker.terminate();
          signal.removeEventListener("abort", abort);
        };
        function abort() {
          stop();
          reject(Error("Cancelled"));
        }
        signal.addEventListener("abort", abort);
        worker.onerror = () => {
          stop();
          reject(Error("Image worker unavailable. Try another browser."));
        };
        worker.onmessage = ({ data }) => {
          if (data.pass) return progress(data.pass);
          stop();
          if (data.error) reject(Error(data.error));
          else resolve(data);
        };
        worker.postMessage({ bitmap, settings }, [bitmap]);
      },
    );
  } finally {
    bitmap.close();
  }
}
