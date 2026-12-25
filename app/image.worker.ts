import { render } from "./engine";
self.onmessage = async ({ data: { bitmap, settings } }) => {
  try {
    const result = await render(bitmap, settings, (pass) =>
      self.postMessage({ pass }),
    );
    self.postMessage(result);
  } catch (e) {
    self.postMessage({
      error: e instanceof Error ? e.message : "Processing failed",
    });
  } finally {
    bitmap.close();
  }
};
