"use client";
import Cloud from "./cloud";
import { prepareLink } from "./download";
import { useState, useRef, useEffect } from "react";
import { track } from "./services";
import { motion, MotionConfig } from "motion/react";
import { CloudUpload, Download, ShieldCheck } from "lucide-react";
import { Tool } from "./registry";
import {
  checkHeader,
  allowed,
  validPixels,
  bytes,
  proportional,
  options,
  Options,
} from "./engine";
import { processImage } from "./process";
type Preview = { url: string; w: number; h: number; blob: Blob };
function stats(p: Preview) {
  return p.w + " × " + p.h + " px · " + (p.blob.size / 1000).toFixed(3) + " KB";
}
export default function Editor({ tool: t }: { tool: Tool }) {
  const exam = t.category === "exam",
    convert = t.id === "jpg-to-png",
    compress = t.id === "compressor" || !!t.kb;
  const [source, set] = useState<Preview>(),
    [result, finish] = useState<Preview>(),
    [drag, hover] = useState(false),
    [error, warn] = useState(""),
    [pass, update] = useState(0),
    [locked, lock] = useState(!exam),
    [binary, unit] = useState(false),
    [split, slide] = useState(50);
  const defaults: Options = {
    w: 0,
    h: 0,
    x: 50,
    y: 50,
    format: convert ? "png" : "jpeg",
    quality: 90,
    max: t.kb,
    min: 0,
    fixed: !compress,
    bg: "#ffffff",
    fill: false,
  };
  const [o, change] = useState<Options>(defaults);
  const task = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      task.current?.abort();
    },
    [],
  );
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
  function edit(part: Partial<Options>) {
    change({ ...o, ...part });
    finish(undefined);
    warn("");
  }
  async function load(file?: File) {
    if (!file) return;
    warn("");
    if (!allowed(file, t.inputs, t.maxBytes))
      return warn("Choose a supported, non-empty image up to 20 MB.");
    update(-1);
    try {
      if (!(await checkHeader(file))) throw Error();
      const bitmap = await createImageBitmap(file);
      const { width: w, height: h } = bitmap;
      bitmap.close();
      if (!validPixels(w, h))
        return warn("Maximum 16 megapixels and 8192 pixels per side.");
      set({ url: URL.createObjectURL(file), blob: file, w, h });
      edit({
        w,
        h,
        format: convert
          ? "png"
          : !compress && !exam
            ? (file.type.slice(6) as Options["format"])
            : "jpeg",
      });
    } catch {
      warn("Cannot read this image. Check the file or try a newer browser.");
    } finally {
      update(0);
    }
  }
  function cancel() {
    task.current?.abort();
    update(0);
  }
  async function run() {
    if (!source) return;
    const parsed = options.safeParse({
      ...o,
      min: bytes(o.min, binary),
      max: bytes(o.max, binary),
    });
    if (!parsed.success)
      return warn(
        "Check pixel dimensions (1–8192, up to 16 MP) and minimum and maximum limits.",
      );
    const controller = new AbortController();
    task.current = controller;
    const timeout = setTimeout(() => {
      if (controller === task.current) {
        cancel();
        warn("Processing timed out. Try a smaller image.");
      }
    }, 60000);
    track("start", t.id);
    update(1);
    warn("");
    finish(undefined);
    try {
      const r = await processImage(
        source.blob as File,
        parsed.data,
        (n) => {
          if (!controller.signal.aborted) update(n);
        },
        controller.signal,
      );
      if (!controller.signal.aborted) track("success", t.id);
      if (!controller.signal.aborted)
        finish({ ...r, url: URL.createObjectURL(r.blob) });
    } catch (e) {
      track("failed", t.id);
      if (!controller.signal.aborted)
        warn(e instanceof Error ? e.message : "Could not process this file.");
    } finally {
      clearTimeout(timeout);
      if (controller === task.current) update(0);
    }
  }
  function dimension(key: "w" | "h", value: number) {
    if (!source) return;
    edit(
      locked
        ? key === "w"
          ? { w: value, h: proportional(value, source.w, source.h) }
          : { h: value, w: proportional(value, source.h, source.w) }
        : { [key]: value },
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="panel editor" google-side-rail-overlap="false">
        {!source ? (
          <>
            <motion.label
              animate={{ scale: drag ? 0.985 : 1 }}
              className="drop"
              onDragOver={(e) => {
                e.preventDefault();
                hover(true);
              }}
              onDragLeave={() => hover(false)}
              onDrop={(e) => {
                e.preventDefault();
                hover(false);
                if (!pass) load(e.dataTransfer.files[0]);
              }}
            >
              <CloudUpload size={54} />
              <strong>{pass ? "Reading image…" : "Drop an image here"}</strong>
              <span className="btn">Choose image</span>
              <p>
                {t.inputs.join(" · ").toUpperCase()} · Up to 20 MB and 16 MP
              </p>
              <input
                disabled={!!pass}
                type="file"
                accept={t.inputs.map((i) => "image/" + i).join(",")}
                onChange={(e) => {
                  load(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </motion.label>
            <Cloud open={load} />
          </>
        ) : (
          <motion.div
            className="work"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
          >
            <div>
              <h3>{!locked && !compress ? "Crop preview" : "Original"}</h3>
              <p>Original · {stats(source)}</p>
              <div className="preview">
                {!locked && o.w > 0 && o.h > 0 && !compress ? (
                  <img
                    alt="Crop preview"
                    src={source.url}
                    style={{
                      objectFit: "cover",
                      width: Math.min(1, o.w / o.h) * 260,
                      height: Math.min(1, o.h / o.w) * 260,
                      objectPosition: o.x + "% " + o.y + "%",
                    }}
                  />
                ) : (
                  <img src={source.url} alt="Original" />
                )}
                {result && compress && (
                  <img
                    style={{ clipPath: "inset(0 0 0 " + split + "%)" }}
                    src={result.url}
                    alt="Processed right side"
                  />
                )}
              </div>
              {result && compress && (
                <label>
                  Compare original and result
                  <input
                    type="range"
                    value={split}
                    onChange={(e) => slide(+e.target.value)}
                  />
                </label>
              )}
              {result && (
                <motion.div initial={{ y: 6 }} animate={{ y: 0 }} role="status">
                  <h3>Result · {o.format.toUpperCase()}</h3>
                  <p>
                    {stats(result)} ·{" "}
                    {Math.round(
                      Math.abs(1 - result.blob.size / source.blob.size) * 100,
                    )}
                    %{" "}
                    {result.blob.size <= source.blob.size
                      ? "smaller"
                      : "larger"}
                  </p>
                  {!compress && (
                    <img className="output" src={result.url} alt="Result" />
                  )}
                  <a
                    onClick={(e) => {
                      track("download_click", t.id);
                      prepareLink(e);
                    }}
                    className="btn"
                    download={
                      "mastereditor." + (o.format === "jpeg" ? "jpg" : o.format)
                    }
                    href={result.url}
                  >
                    <Download />
                    Download image
                  </a>
                </motion.div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run();
              }}
            >
              <fieldset disabled={!!pass}>
                {!convert && (
                  <>
                    <div className="pair">
                      {(["w", "h"] as const).map((k) => (
                        <label key={k}>
                          {k === "w" ? "Width" : "Height"} (px)
                          <input
                            type="number"
                            min="1"
                            required
                            value={o[k] || ""}
                            onChange={(e) => dimension(k, +e.target.value)}
                          />
                        </label>
                      ))}
                    </div>
                    <label>
                      <input
                        type="checkbox"
                        checked={locked}
                        onChange={() => {
                          lock(!locked);
                          edit(
                            !locked
                              ? { h: proportional(o.w, source.w, source.h) }
                              : {},
                          );
                        }}
                      />{" "}
                      Lock original ratio
                    </label>
                    {!locked && (
                      <>
                        <p>Crop to fit the new ratio</p>
                        {(["x", "y"] as const).map((k) => (
                          <label key={k}>
                            {k === "x" ? "Horizontal" : "Vertical"} position
                            <input
                              type="range"
                              value={o[k]}
                              onChange={(e) => edit({ [k]: +e.target.value })}
                            />
                          </label>
                        ))}
                      </>
                    )}
                    <label>
                      Output format
                      <select
                        value={o.format}
                        onChange={(e) =>
                          edit({ format: e.target.value as Options["format"] })
                        }
                      >
                        {t.outputs.map((i) => (
                          <option value={i} key={i}>
                            {i.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </label>
                    {o.format !== "png" && (
                      <label>
                        Quality · {o.quality}%
                        <input
                          min="1"
                          type="range"
                          value={o.quality}
                          onChange={(e) => edit({ quality: +e.target.value })}
                        />
                      </label>
                    )}
                    {exam && (
                      <label>
                        Background for transparent areas
                        <input
                          type="color"
                          value={o.bg}
                          onChange={(e) =>
                            edit({ bg: e.target.value, fill: true })
                          }
                        />
                      </label>
                    )}
                    {(compress || exam) && (
                      <>
                        <div className="pair">
                          {exam && (
                            <label>
                              Minimum
                              <input
                                type="number"
                                min="0"
                                value={o.min || ""}
                                onChange={(e) => edit({ min: +e.target.value })}
                              />
                            </label>
                          )}
                          <label>
                            Maximum
                            <input
                              type="number"
                              min="1"
                              required={!!t.kb}
                              placeholder="Optional"
                              value={o.max || ""}
                              onChange={(e) => edit({ max: +e.target.value })}
                            />
                          </label>
                          <label>
                            Unit
                            <select
                              value={binary ? "KiB" : "KB"}
                              onChange={(e) => {
                                unit(e.target.value === "KiB");
                                edit({});
                              }}
                            >
                              <option>KB</option>
                              <option>KiB</option>
                            </select>
                          </label>
                        </div>
                        {compress && (
                          <p>
                            Dimensions may shrink to meet the limit. PNG uses
                            resizing only.
                          </p>
                        )}
                      </>
                    )}
                  </>
                )}
                <button className="btn">
                  {pass
                    ? "Processing · pass " + pass
                    : convert
                      ? "Convert to PNG"
                      : compress
                        ? "Compress image"
                        : "Resize image"}
                </button>
              </fieldset>
              <button
                type="button"
                className="reset"
                onClick={() => {
                  if (pass) cancel();
                  else {
                    set(undefined);
                    change(defaults);
                    lock(!exam);
                    unit(false);
                    slide(50);
                    finish(undefined);
                    warn("");
                  }
                }}
              >
                {pass ? "Cancel" : "Reset"}
              </button>
            </form>
          </motion.div>
        )}
        {error && <p role="alert">{error}</p>}
        <p className="local">
          <ShieldCheck size={17} />
          Processed locally in your browser
        </p>
      </div>
    </MotionConfig>
  );
}
