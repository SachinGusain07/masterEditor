"use client";
import Backdrop from "./backdrop";
import Cloud from "./cloud";
import { prepareLink } from "./download";
import { useEffect, useState, useRef } from "react";
import {
  X,
  ImagePlus,
  CloudUpload,
  Download,
  ArrowLeftRight,
  RotateCcw,
  SlidersHorizontal,
  Maximize2,
  LockKeyhole,
  Undo2,
  Redo2,
  ImageIcon,
} from "lucide-react";
import { checkHeader, validPixels, Options, proportional } from "./engine";
import { processImage } from "./process";
import { keyColor, portrait } from "./cutout";
import { track } from "./services";
import Brush, { trace, type Stroke, type BrushMode } from "./brush";
import {
  Eraser,
  Brush as BrushIcon,
  WandSparkles,
  SplitSquareHorizontal,
} from "lucide-react";
const cached = new WeakMap<File, { key: string; image: HTMLCanvasElement }>();
import { emptyArt } from "./artwork";
import Decorate from "./decorate";
const defaults = {
  art: emptyArt,
  backdrop: undefined as Options["backdrop"],
  strokes: [] as Stroke[],
  format: "jpeg" as Options["format"],
  quality: 78,
  max: 0,
  w: 0,
  h: 0,
  ratio: "Original",
  x: 50,
  y: 50,
  rotation: 0,
  mirror: false,
  light: 100,
  contrast: 100,
  saturation: 100,
  mark: "",
  ink: "#ffffff",
  opacity: 80,
  font: 5,
  position: 90,
  remove: "None",
  key: "#ffffff",
  tolerance: 45,
  cutoff: 12,
  bg: "#ffffff",
  fill: false,
};
type Settings = typeof defaults;
type Source = { file: File; url: string; w: number; h: number };
const size = (n: number) =>
  n >= 1e6 ? (n / 1e6).toFixed(2) + " MB" : (n / 1000).toFixed(1) + " KB";
async function transform(source: Source, s: Settings, signal: AbortSignal) {
  const swap = s.rotation % 180 !== 0,
    w = swap ? source.h : source.w,
    h = swap ? source.w : source.h;
  let file = source.file;
  if (
    s.rotation ||
    s.mirror ||
    s.light !== 100 ||
    s.contrast !== 100 ||
    s.saturation !== 100 ||
    s.mark ||
    s.strokes.length ||
    s.remove !== "None"
  ) {
    const img = await createImageBitmap(file),
      canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(s.mirror ? -1 : 1, 1);
    ctx.rotate((s.rotation * Math.PI) / 180);
    ctx.filter =
      "brightness(" +
      s.light +
      "%) contrast(" +
      s.contrast +
      "%) saturate(" +
      s.saturation +
      "%)";
    ctx.translate(-img.width / 2, -img.height / 2);
    const matrix = ctx.getTransform();
    ctx.drawImage(img, 0, 0);
    img.close();
    ctx.restore();
    const original = s.strokes.some((p) => p.mode === "Restore")
      ? await createImageBitmap(canvas)
      : null;
    if (s.remove === "Portrait") {
      try {
        const key = [
          s.cutoff,
          s.rotation,
          s.mirror,
          s.light,
          s.contrast,
          s.saturation,
        ].join();
        const saved = cached.get(file);
        if (saved?.key === key) {
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(saved.image, 0, 0);
        } else {
          await portrait(canvas, s.cutoff);
          const image = document.createElement("canvas");
          image.width = w;
          image.height = h;
          image.getContext("2d")!.drawImage(canvas, 0, 0);
          cached.set(file, { key, image });
        }
      } catch {
        throw Error(
          "Portrait mask unavailable. Enable WebGL or try Color removal.",
        );
      }
    }
    if (s.remove === "Color") keyColor(canvas, s.key, s.tolerance);
    signal.throwIfAborted();
    if (s.strokes.length) {
      ctx.save();
      ctx.setTransform(matrix);
      for (const stroke of s.strokes) {
        ctx.save();
        if (stroke.mode === "Restore" && original) {
          const pattern = ctx.createPattern(original, "no-repeat")!;
          pattern.setTransform(matrix.inverse());
          ctx.strokeStyle = pattern;
          trace(ctx, stroke, original, true);
        } else trace(ctx, stroke, canvas);
        ctx.restore();
      }
      ctx.restore();
    }
    original?.close();
    if (s.mark) {
      ctx.fillStyle = s.ink;
      ctx.globalAlpha = s.opacity / 100;
      ctx.font = "bold " + (w * s.font) / 100 + "px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.mark, w / 2, (h * s.position) / 100, w * 0.94);
    }
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) =>
        b ? resolve(b) : reject(Error("Unable to transform image")),
      ),
    );
    file = new File([blob], "edit.png", { type: "image/png" });
  }
  signal.throwIfAborted();
  return processImage(
    file,
    { ...s, w: s.w, h: s.h, min: 0, max: s.max * 1000, fixed: !s.max },
    () => {},
    signal,
  );
}
export default function Photo({
  mode,
  send,
}: {
  mode: string;
  send?: (file: File) => void;
}) {
  const [brush, selectBrush] = useState<BrushMode | null>(null),
    [diameter, width] = useState(6);
  const photoMode = mode === "photo-editor",
    [activeLayer, selectLayer] = useState(-1);
  const removing = mode === "remove-background";
  const [source, set] = useState<Source>(),
    [result, finish] = useState<Source & { settings: Settings }>(),
    [error, warn] = useState(""),
    [split, slide] = useState(50),
    [busy, working] = useState(false);
  const [history, save] = useState([defaults]),
    [index, go] = useState(0),
    s = history[index],
    seq = useRef(0),
    stage = useRef<HTMLDivElement>(null);
  function edit(p: Partial<Settings>) {
    if (photoMode) slide(0);
    const edits = [...history.slice(0, index + 1), { ...s, ...p }];
    const next = edits.length > 40 ? [edits[0], ...edits.slice(-39)] : edits;
    save(next);
    go(next.length - 1);
  }
  async function load(file: File) {
    const id = ++seq.current;
    try {
      if (file.size > 20000000 || !(await checkHeader(file)))
        throw Error("Choose a JPG, PNG or WebP under 20 MB.");
      const img = await createImageBitmap(file),
        w = img.width,
        h = img.height;
      img.close();
      if (id !== seq.current) return;
      if (!validPixels(w, h))
        throw Error("Use up to 16 MP and 8192 pixels per side.");
      selectBrush(null);
      set({ file, url: URL.createObjectURL(file), w, h });
      save([
        {
          ...defaults,
          w,
          h,
          format:
            mode === "remove-background" || file.type === "image/png"
              ? "png"
              : "jpeg",
        },
      ]);
      go(0);
      selectLayer(-1);
      slide(photoMode ? 0 : 50);
    } catch {
      if (id === seq.current)
        warn(
          "Could not load image. Use JPG, PNG or WebP up to 20 MB and 16 MP.",
        );
    }
  }

  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source.url);
    },
    [source],
  );
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );
  useEffect(() => {
    if (!source) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      working(true);
      warn("");

      try {
        if (!validPixels(s.w, s.h) || s.max < 0)
          throw Error("Check dimensions and file limit.");
        const r = await transform(source, s, controller.signal);
        if (!controller.signal.aborted)
          finish({
            settings: s,
            file: new File([r.blob], "mastereditor." + s.format, {
              type: r.blob.type,
            }),
            url: URL.createObjectURL(r.blob),
            w: r.w,
            h: r.h,
          });
      } catch (e) {
        if (!controller.signal.aborted)
          warn(
            e instanceof Error
              ? e.message
              : "Processing failed. Try another setting.",
          );
      } finally {
        if (!controller.signal.aborted) working(false);
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [source, s]);
  function range(
    key: keyof Settings,
    label: string,
    min = 0,
    max = 100,
    suffix = "%",
  ) {
    return (
      <label>
        <span>
          {label}
          <b>
            {String(s[key])}
            {suffix}
          </b>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={Number(s[key])}
          onChange={(e) => edit({ [key]: +e.target.value })}
        />
      </label>
    );
  }
  function select(key: keyof Settings, title: string, values: string[]) {
    return (
      <label>
        {title}
        <select
          value={String(s[key])}
          onChange={(e) => edit({ [key]: e.target.value })}
        >
          {values.map((v) => (
            <option key={v} value={v}>
              {key === "format" ? v.toUpperCase() : v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const [batch, queue] = useState<File[]>([]),
    [packing, pack] = useState(0);
  function pick(list: FileList | File[] | null) {
    const files = Array.from(list || []);
    if (!files.length) return;
    if (files.length > 20 || files.reduce((n, f) => n + f.size, 0) > 60000000)
      return warn("Select up to 20 images totaling 60 MB.");
    queue(files);
    load(files[0]);
  }
  async function zip() {
    const data: Record<string, Uint8Array> = {};
    let total = 0;
    try {
      warn("");
      for (const [i, file] of batch.entries()) {
        pack(i + 1);
        if (!(await checkHeader(file)) || file.size > 20000000)
          throw Error("Check file " + (i + 1) + " for size or format.");
        const img = await createImageBitmap(file),
          w = img.width,
          h = img.height;
        img.close();
        if (!validPixels(w, h))
          throw Error("An image exceeds the 16 MP or 8192 px limit.");
        const swap = s.rotation % 180 !== 0;
        const r = await transform(
          { file, url: "", w, h },
          { ...s, strokes: [], w: swap ? h : w, h: swap ? w : h },
          new AbortController().signal,
        );
        total += r.blob.size;
        if (total > 100000000)
          throw Error("Batch output exceeds 100 MB. Select fewer photos.");
        data["image-" + (i + 1) + "." + s.format] = new Uint8Array(
          await r.blob.arrayBuffer(),
        );
      }
      const { zipSync } = await import("fflate");
      const { save } = await import("./document");
      save(
        new Blob([new Uint8Array(zipSync(data, { level: 0 }))], {
          type: "application/zip",
        }),
        "images.zip",
      );
    } catch (e) {
      warn(e instanceof Error ? e.message : "Unable to process the batch.");
    } finally {
      pack(0);
    }
  }
  const diff =
    result && source
      ? Math.round((1 - result.file.size / source.file.size) * 100)
      : 0;
  function mask(remove: string) {
    selectBrush(null);
    edit({ remove, format: "png" });
    slide(0);
  }
  if (!source)
    return (
      <div className="box startImage">
        <label
          className="upload"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files);
          }}
        >
          <span className="imageGlyph">
            <ImagePlus />
          </span>
          <strong>
            {removing ? "Choose an image to cut out" : "Drop your images here"}
          </strong>
          <p>
            {removing
              ? "Start with automatic removal or use the brush by hand."
              : "Select up to 20 images from your device."}
          </p>
          <span className="btn">
            <CloudUpload />
            {removing ? "Choose image" : "Choose images"}
          </span>
          <small>JPG, PNG or WebP · Up to 20 MB each</small>
          <input
            aria-label="Open image"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              pick(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <Cloud open={(file) => pick([file])} />
        {error && <p role="alert">{error}</p>}
        <small>
          <LockKeyhole size={15} /> Your images stay on this device
        </small>
      </div>
    );
  const out = result && result.settings === s ? result : undefined;
  return (
    <div className="columns">
      <div className="box viewer">
        <label
          className="upload"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files);
          }}
        >
          <CloudUpload />
          <span>
            Drop images here or <b>browse files</b>
            <small>JPG, PNG, WEBP · 20 MB each</small>
          </span>
          <input
            multiple
            aria-label="Open image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              pick(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <div className="filebar">
          <ImageIcon size={17} />
          <strong>{source?.file.name}</strong>
          <button
            aria-label="Remove image"
            title="Remove image"
            onClick={() => {
              seq.current++;
              set(undefined);
              finish(undefined);
              selectBrush(null);
              queue([]);
              warn("");
              working(false);
              save([defaults]);
              go(0);
            }}
          >
            <X />
          </button>
          <button
            aria-label="Undo"
            disabled={!index}
            onClick={() => go(index - 1)}
          >
            <Undo2 />
          </button>
          <button
            aria-label="Redo"
            disabled={index === history.length - 1}
            onClick={() => go(index + 1)}
          >
            <Redo2 />
          </button>
          <button
            hidden={removing && !!brush}
            aria-label="Fullscreen preview"
            onClick={() => stage.current?.requestFullscreen?.()}
          >
            <Maximize2 />
          </button>
        </div>
        {removing && (
          <div className="brushbox">
            <div className="brushbar">
              <button
                className="btn"
                disabled={busy || !source}
                onClick={() => mask("Portrait")}
              >
                <WandSparkles />
                {s.remove === "Portrait" && busy ? "Removing…" : "Auto remove"}
              </button>
              {(["Erase", "Restore"] as const).map((m) => (
                <button
                  key={m}
                  disabled={!source}
                  aria-pressed={brush === m}
                  onClick={() => {
                    selectBrush(m);
                    slide(0);
                    if (s.format !== "png" || s.fill || error)
                      edit({
                        format: "png",
                        fill: false,
                        ...(error ? { remove: "None" } : {}),
                      });
                  }}
                >
                  {m === "Erase" ? <Eraser /> : <BrushIcon />}
                  {m}
                </button>
              ))}
              <button
                aria-pressed={!brush}
                onClick={() => {
                  selectBrush(null);
                  slide(50);
                }}
              >
                <SplitSquareHorizontal />
                Compare
              </button>
            </div>
            {brush && (
              <div className="brushsize">
                <label>
                  Brush size
                  <input
                    type="range"
                    min=".3"
                    max="25"
                    step=".1"
                    value={diameter}
                    onChange={(e) => width(+e.target.value)}
                  />
                  {diameter}%
                </label>
                <button
                  disabled={!s.strokes.length}
                  onClick={() => edit({ strokes: [] })}
                >
                  Clear brush edits
                </button>
              </div>
            )}
          </div>
        )}
        {removing && brush && source ? (
          <Brush
            source={source}
            mode={brush}
            diameter={diameter}
            settings={s}
            url={out?.url}
            commit={(stroke) =>
              edit({
                strokes: [...s.strokes, stroke],
                format: "png",
                fill: false,
              })
            }
          />
        ) : (
          <div className="compare" ref={stage}>
            {source && <img alt="Original" src={source.url} />}
            {out && (
              <img
                alt="Edited"
                style={{ clipPath: "inset(0 0 0 " + split + "%)" }}
                src={out.url}
              />
            )}
            {photoMode && s.art.layers[activeLayer] ? (
              <button
                className="placeLayer"
                aria-label="Position selected layer"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect(),
                    k = Math.min(r.width / s.w, r.height / s.h);
                  const pct = (d: number, n: number) =>
                    Math.max(
                      0,
                      Math.min(100, Math.round(50 + (d * 100) / (n * k))),
                    );
                  edit({
                    art: {
                      ...s.art,
                      layers: s.art.layers.map((l, i) =>
                        i === activeLayer
                          ? {
                              ...l,
                              x: pct(e.clientX - r.left - r.width / 2, s.w),
                              y: pct(e.clientY - r.top - r.height / 2, s.h),
                            }
                          : l,
                      ),
                    },
                  });
                }}
              />
            ) : (
              <>
                <span>Original</span>
                <span>
                  {busy
                    ? "Processing…"
                    : mode === "compressor"
                      ? "Compressed"
                      : "Edited"}
                </span>
                <i style={{ left: split + "%" }}>
                  <ArrowLeftRight />
                </i>
                <input
                  aria-label="Compare before and after"
                  type="range"
                  value={split}
                  onChange={(e) => slide(+e.target.value)}
                />
              </>
            )}
          </div>
        )}
        <div className="stats" aria-live="polite">
          {[
            ["Original size", source ? size(source.file.size) : "—"],
            ["Output size", out ? size(out.file.size) : "—"],
            [
              diff < 0 ? "Increase" : "Reduction",
              out ? Math.abs(diff) + "%" : "—",
            ],
          ].map(([name, v]) => (
            <div key={name}>
              {name}
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </div>
      <div className="box settings">
        <div className="filebar">
          <SlidersHorizontal />
          <strong>Settings</strong>
          <button
            aria-label="Reset settings"
            onClick={() => {
              go(0);
              save([history[0]]);
              selectBrush(null);
            }}
          >
            <RotateCcw />
          </button>
        </div>
        {mode === "resize" && source && (
          <>
            <div className="duo">
              {(["w", "h"] as const).map((k) => (
                <label key={k}>
                  {k === "w" ? "Width" : "Height"} (px)
                  <input
                    type="number"
                    value={s[k] || ""}
                    onChange={(e) => {
                      const n = +e.target.value;
                      edit(
                        k === "w"
                          ? {
                              w: n,
                              h: proportional(
                                n,
                                s.w || source.w,
                                s.h || source.h,
                              ),
                            }
                          : {
                              h: n,
                              w: proportional(
                                n,
                                s.h || source.h,
                                s.w || source.w,
                              ),
                            },
                      );
                    }}
                  />
                </label>
              ))}
            </div>
            <small>Aspect ratio locked. Use Crop to change it.</small>
          </>
        )}
        {mode === "crop" && source && (
          <>
            <div className="duo">
              <button
                onClick={() =>
                  edit({ rotation: (s.rotation + 90) % 360, w: s.h, h: s.w })
                }
              >
                Rotate 90°
              </button>
              <button
                aria-pressed={s.mirror}
                onClick={() => edit({ mirror: !s.mirror })}
              >
                Mirror
              </button>
            </div>
            <label>
              Crop ratio
              <select
                value={s.ratio}
                onChange={(e) => {
                  const v = e.target.value,
                    [a, b] = v.split(":").map(Number),
                    w = s.rotation % 180 ? source.h : source.w,
                    h = s.rotation % 180 ? source.w : source.h;
                  edit({
                    ratio: v,
                    w: a ? Math.round(Math.min(w, (h * a) / b)) : w,
                    h: a ? Math.round(Math.min(h, (w * b) / a)) : h,
                  });
                }}
              >
                {["Original", "1:1", "4:5", "3:2", "16:9", "9:16"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            {range("x", "Horizontal")}
            {range("y", "Vertical")}
          </>
        )}
        {photoMode && (
          <>
            <div className="filterPresets">
              {Object.entries({
                Original: [100, 100, 100],
                Mono: [100, 115, 0],
                Vivid: [105, 115, 145],
                Soft: [112, 90, 85],
              }).map(([name, [light, contrast, saturation]]) => (
                <button
                  key={name}
                  aria-pressed={
                    light === s.light &&
                    contrast === s.contrast &&
                    saturation === s.saturation
                  }
                  onClick={() => edit({ light, contrast, saturation })}
                >
                  {name}
                </button>
              ))}
            </div>
            <Decorate
              art={s.art}
              change={(art) => edit({ art })}
              active={activeLayer}
              select={selectLayer}
            />
            {s.art.layers[activeLayer] && (
              <button onClick={() => selectLayer(-1)}>Done positioning</button>
            )}
          </>
        )}
        {(photoMode || mode === "adjust") && (
          <>
            {range("light", "Brightness", 0, 200)}
            {range("contrast", "Contrast", 0, 200)}
            {range("saturation", "Saturation", 0, 200)}
          </>
        )}
        {mode === "watermark" && (
          <>
            <label>
              Watermark text
              <input
                placeholder="Your credit"
                value={s.mark}
                maxLength={100}
                onChange={(e) => edit({ mark: e.target.value })}
              />
            </label>
            <label>
              Text color
              <input
                type="color"
                value={s.ink}
                onChange={(e) => edit({ ink: e.target.value })}
              />
            </label>
            {range("font", "Size", 1, 20)}
            {range("opacity", "Opacity")}
            {range("position", "Vertical position", 5, 95)}
          </>
        )}
        {mode === "remove-background" && (
          <>
            <label>
              Remove background
              <select
                value={s.remove}
                onChange={(e) => {
                  mask(e.target.value);
                  slide(0);
                }}
              >
                {["None", "Portrait", "Color"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <small>
              Portrait uses a local person mask. For objects on a plain backdrop
              choose Color.
            </small>
            {s.remove === "Portrait" &&
              range("cutoff", "Remove faint edges", 0, 90)}
            {s.remove === "Color" && (
              <>
                <label>
                  Remove color
                  <input
                    type="color"
                    value={s.key}
                    onChange={(e) => edit({ key: e.target.value })}
                  />
                </label>
                {range("tolerance", "Tolerance", 0, 255, "")}
              </>
            )}
            <Backdrop
              key={source.url}
              value={s.backdrop}
              needsCut={s.remove === "None" && !s.strokes.length}
              change={(backdrop) => {
                slide(0);
                selectBrush(null);
                edit({
                  backdrop,
                  fill: false,
                  format: backdrop ? s.format : "png",
                });
              }}
            />
            <label>
              <input
                type="checkbox"
                checked={s.fill}
                onChange={(e) => {
                  selectBrush(null);
                  slide(0);
                  edit({ backdrop: undefined, fill: e.target.checked });
                }}
              />{" "}
              Replace with solid color
            </label>
            <div className="filterPresets">
              {Object.entries({
                Transparent: "",
                White: "#ffffff",
                Blue: "#2474cd",
                Black: "#000000",
              }).map(([name, bg]) => (
                <button
                  key={name}
                  onClick={() => {
                    slide(0);
                    selectBrush(null);
                    edit({
                      backdrop: undefined,
                      fill: !!bg,
                      bg: bg || s.bg,
                      format: "png",
                    });
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            {s.fill && (
              <input
                aria-label="Background"
                type="color"
                value={s.bg}
                onChange={(e) => edit({ bg: e.target.value })}
              />
            )}
          </>
        )}
        {s.format !== "png" && range("quality", "Image quality", 1, 100)}
        {select("format", "Output format", ["jpeg", "webp", "png"])}
        {mode === "compressor" && (
          <>
            <label>
              Target size (KB)
              <input
                type="number"
                min={1}
                value={s.max || ""}
                placeholder="No limit"
                onChange={(e) => edit({ max: +e.target.value })}
              />
            </label>
            <div className="presets">
              {[10, 20, 50, 100, 200].map((n) => (
                <button
                  key={n}
                  aria-pressed={s.max === n}
                  onClick={() => edit({ max: s.max === n ? 0 : n })}
                >
                  {n}
                </button>
              ))}
            </div>
            <small>Maximum size. Dimensions may shrink to fit.</small>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="export">
          {batch.length > 1 && (
            <>
              <small>
                Previewing first image. ZIP excludes manual strokes and uses
                original dimensions with edits except crop and resize.
              </small>
              <button disabled={!!packing || !out} onClick={zip}>
                {packing
                  ? "Processing " + packing + " of " + batch.length
                  : "Download all " + batch.length + " as ZIP"}
              </button>
            </>
          )}
          {send && out && !busy && (
            <button onClick={() => send(out.file)}>Add result to PDF →</button>
          )}
          <small>
            {out
              ? out.w + " × " + out.h + " px · " + s.format.toUpperCase()
              : busy
                ? "Rendering preview…"
                : "Waiting for image"}
          </small>
          {out && !busy ? (
            <a
              className="btn"
              download={out.file.name}
              href={out.url}
              onClick={(e) => {
                track("download_click", mode);
                prepareLink(e);
              }}
            >
              <Download />
              Download image
            </a>
          ) : (
            <button disabled className="btn">
              {error ? "Review settings" : "Preparing image…"}
            </button>
          )}
          <small>
            <LockKeyhole size={14} /> Processed in your browser
          </small>
        </div>
      </div>
    </div>
  );
}
