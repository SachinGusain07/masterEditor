import type { SelfieSegmentation } from "@mediapipe/selfie_segmentation";
let loaded: Promise<void> | undefined;
export async function portrait(canvas: HTMLCanvasElement, cutoff: number) {
  await (loaded ??= new Promise<void>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "/runtime/selfie_segmentation.js";
    tag.onload = () => resolve();
    tag.onerror = reject;
    document.head.append(tag);
  }));
  const Model = (
    window as unknown as {
      SelfieSegmentation: new (o: {
        locateFile: (s: string) => string;
      }) => SelfieSegmentation;
    }
  ).SelfieSegmentation;
  const model = new Model({ locateFile: (s) => "/runtime/" + s });
  model.setOptions({ modelSelection: 0 });
  const ctx = canvas.getContext("2d")!;
  model.onResults(({ segmentationMask }) => {
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(segmentationMask, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "source-over";
  });
  try {
    await model.send({ image: canvas });
    if (cutoff > 0) {
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const low = (255 * cutoff) / 100;
      for (let i = 3; i < image.data.length; i += 4)
        image.data[i] = Math.max(
          0,
          ((image.data[i] - low) * 255) / (255 - low),
        );
      ctx.putImageData(image, 0, 0);
    }
  } finally {
    await model.close();
  }
}
export function keyColor(
  c: HTMLCanvasElement,
  color: string,
  tolerance: number,
) {
  const ctx = c.getContext("2d")!,
    frame = ctx.getImageData(0, 0, c.width, c.height),
    d = frame.data;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < d.length; i += 4) {
    const distance = Math.sqrt(
      (d[i] - r) ** 2 + (d[i + 1] - g) ** 2 + (d[i + 2] - b) ** 2,
    );
    d[i + 3] *= Math.max(0, Math.min(1, (distance - tolerance) / 24));
  }
  ctx.putImageData(frame, 0, 0);
}
