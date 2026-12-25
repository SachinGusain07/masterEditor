"use client";
import Cloud from "./cloud";
import { useEffect, useRef, useState } from "react";
import {
  FilePlus2,
  Download,
  ChevronLeft,
  ChevronRight,
  Upload,
  Type,
  ImagePlus,
} from "lucide-react";
import {
  Sheet,
  Item,
  build,
  save,
  encode,
  paint,
  lines,
  readSheets,
  picture,
  line,
  fresh,
  fonts,
} from "./document";
import Extras from "./pdf-extras";
const sample = [
  {
    ...fresh(),
    items: [
      line("Tour preview", 48, 80, 26),
      line("Your document will appear here.", 48, 122, 16),
    ],
  },
];
export default function Pdf({
  touring,
  mode,
  transfer,
  clear,
}: {
  touring: boolean;
  mode: string;
  transfer?: File;
  clear: () => void;
}) {
  const [documents, set] = useState<Sheet[]>([]),
    [index, go] = useState(0),
    [selected, select] = useState(-1),
    [detected, detect] = useState<Item[]>([]),
    [error, warn] = useState(""),
    [busy, status] = useState(""),
    [format, choose] = useState("png"),
    [scale, res] = useState(2),
    [paper, pick] = useState("A4"),
    [zoom, magnify] = useState(100);
  const pages = touring && !documents.length ? sample : documents;
  const page = pages[index],
    item = page?.items[selected],
    canvas = useRef<HTMLCanvasElement>(null);
  const blank =
    paper === "Letter"
      ? fresh(612, 792)
      : paper === "Landscape"
        ? fresh(842, 595)
        : fresh();
  function jump(n: number) {
    go(n);
    select(-1);
    warn("");
  }
  function append(list: Sheet[]) {
    if (pages.length + list.length > 100) throw Error("Maximum 100 pages.");
    set([...pages, ...list]);
    jump(pages.length);
  }
  function update(items: Item[]) {
    set(pages.map((p, j) => (j === index ? { ...page, items } : p)));
  }
  function add(i: Item) {
    update([...page.items, i]);
    select(page.items.length);
  }
  function replace(i: Item) {
    const prev = page.items.findIndex(
      (j) => j.cover && j.cover.x === i.cover?.x && j.cover.y === i.cover.y,
    );
    if (prev >= 0) select(prev);
    else add(i);
  }
  function edit(part: Partial<Item>) {
    update(page.items.map((i, j) => (j === selected ? { ...i, ...part } : i)));
  }
  function move(n: number) {
    const copy = [...pages];
    copy.splice(n, 0, ...copy.splice(index, 1));
    set(copy);
    jump(n);
  }
  async function run(label: string, fn: () => Promise<void>) {
    status(label);
    warn("");
    try {
      await fn();
    } catch (e) {
      warn(e instanceof Error ? e.message : "Unable to process file.");
    } finally {
      status("");
    }
  }
  useEffect(() => {
    if (!page) return;
    let active = true;
    const id = setTimeout(() => {
      paint(page, Math.min(1.6, 1800 / Math.max(page.w, page.h)))
        .then((c) => {
          if (active && canvas.current) {
            canvas.current.width = c.width;
            canvas.current.height = c.height;
            canvas.current.getContext("2d")!.drawImage(c, 0, 0);
          }
        })
        .catch(() => {
          if (active) warn("Preview unavailable.");
        });
    }, 50);
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, [page]);
  const pdf = page?.pdf,
    num = page?.num;
  useEffect(() => {
    let active = true;
    lines({ ...fresh(), pdf, num })
      .then((d) => {
        if (active) detect(d);
      })
      .catch(() => {
        if (active) detect([]);
      });
    return () => {
      active = false;
    };
  }, [pdf, num]);
  const docs = useRef(new Set<NonNullable<Sheet["pdf"]>>());
  useEffect(() => {
    const current = docs.current;
    for (const p of pages) if (p.pdf) current.add(p.pdf);
    for (const doc of current)
      if (!pages.some((p) => p.pdf === doc)) {
        doc.loadingTask.destroy();
        current.delete(doc);
      }
  }, [pages]);
  useEffect(() => {
    const current = docs.current;
    return () => {
      for (const doc of current) doc.loadingTask.destroy();
    };
  }, []);
  async function images(all: boolean) {
    const zip: Record<string, Uint8Array> = {};
    let bytes = 0;
    for (const [j, p] of (all ? pages : [page]).entries()) {
      const blob = await encode(await paint(p, scale), "image/" + format),
        name = "page-" + ((all ? j : index) + 1) + "." + format;
      if (!all) return save(blob, name);
      bytes += blob.size;
      if (bytes > 120000000)
        throw Error("ZIP exceeds 120 MB. Export individual pages.");
      zip[name] = new Uint8Array(await blob.arrayBuffer());
    }
    const { zipSync } = await import("fflate");
    save(
      new Blob([new Uint8Array(zipSync(zip, { level: 0 }))], {
        type: "application/zip",
      }),
      "pages.zip",
    );
  }
  const exports = (
    <>
      <div className="duo" data-tour="resolution">
        <label>
          Image type
          <select value={format} onChange={(e) => choose(e.target.value)}>
            <option value="png">PNG</option>
            <option value="jpeg">JPG</option>
          </select>
        </label>
        <label>
          Resolution
          <select value={scale} onChange={(e) => res(+e.target.value)}>
            {[1, 2, 3].map((v) => (
              <option key={v} value={v}>
                {v * 72} dpi
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="duo">
        <button
          data-tour="render"
          onClick={() => run("Rendering", () => images(false))}
        >
          Save image
        </button>
        <button
          data-tour="pack"
          onClick={() => run("Packing", () => images(true))}
        >
          All as ZIP
        </button>
      </div>
    </>
  );
  return (
    <fieldset
      disabled={!!busy}
      className="columns pdfdesk"
      data-sample={pages === sample}
    >
      <div className="box viewer">
        {transfer && (
          <div className="duo">
            <button
              className="btn"
              onClick={() =>
                run("Importing", async () => {
                  append(await readSheets([transfer], blank));
                  clear();
                })
              }
            >
              Insert edited image
            </button>
            <button onClick={clear}>Dismiss</button>
          </div>
        )}
        <label
          className="upload"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!busy)
              run("Opening", async () =>
                append(
                  await readSheets(Array.from(e.dataTransfer.files), blank),
                ),
              );
          }}
        >
          <Upload />
          <span>
            {pages.length ? "Append" : "Open"} PDF or images <b>Browse files</b>
            <small>PDF, JPG, PNG, WebP · up to 50 MB</small>
          </span>
          <input
            type="file"
            aria-label="Open documents"
            multiple
            accept=".pdf,image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = Array.from(e.target.files || []);
              if (f.length)
                run("Opening", async () => append(await readSheets(f, blank)));
              e.target.value = "";
            }}
          />
        </label>
        <Cloud
          pdf
          open={(file) =>
            run("Opening", async () => append(await readSheets([file], blank)))
          }
        />
        {mode === "sign" && (
          <div className="certificateLink">
            <a
              href="/certificate.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Sign with a P12 or PFX certificate ↗
            </a>
            <small>
              Open the final PDF in a separate signing tab. Download any edits
              first.
            </small>
          </div>
        )}
        {page ? (
          <>
            <div className="filebar">
              <button
                aria-label="Previous page"
                disabled={!index}
                onClick={() => jump(index - 1)}
              >
                <ChevronLeft />
              </button>
              <strong>
                Page {index + 1} / {pages.length}
              </strong>
              <button
                aria-label="Next page"
                disabled={index === pages.length - 1}
                onClick={() => jump(index + 1)}
              >
                <ChevronRight />
              </button>
              <select
                aria-label="Zoom"
                value={zoom}
                onChange={(e) => magnify(+e.target.value)}
              >
                {[50, 75, 100, 150, 200].map((v) => (
                  <option key={v} value={v}>
                    {v}%
                  </option>
                ))}
              </select>
            </div>
            <div className="paper">
              <canvas
                ref={canvas}
                aria-label="Page preview"
                style={{ width: zoom + "%" }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect(),
                    u = (e.clientX - rect.left) / rect.width,
                    v = (e.clientY - rect.top) / rect.height,
                    [a, b] =
                      page.turn === 90
                        ? [v, 1 - u]
                        : page.turn === 180
                          ? [1 - u, 1 - v]
                          : page.turn === 270
                            ? [1 - v, u]
                            : [u, v],
                    x = a * page.w,
                    y = b * page.h;
                  if (item) edit({ x: Math.round(x), y: Math.round(y) });
                  else {
                    const match = detected.find(
                      (i) =>
                        i.cover &&
                        x >= i.cover.x &&
                        x < i.cover.x + i.cover.w &&
                        y >= i.cover.y &&
                        y < i.cover.y + i.cover.h,
                    );
                    if (match) replace(match);
                  }
                }}
              />
            </div>
            <small>
              {item
                ? "Click on the page to position the selected item."
                : "Click a detected text line to edit it."}
            </small>
            <div className="presets">
              <button disabled={!index} onClick={() => move(index - 1)}>
                Move up
              </button>
              <button
                disabled={index === pages.length - 1}
                onClick={() => move(index + 1)}
              >
                Move down
              </button>
              <button
                disabled={pages.length >= 100}
                onClick={() => append([page])}
              >
                Duplicate
              </button>
              <button
                onClick={() => {
                  set(pages.filter((_, j) => j !== index));
                  jump(Math.max(0, index - 1));
                }}
              >
                Delete
              </button>
            </div>
          </>
        ) : (
          <div className="empty">
            <FilePlus2 size={58} />
            <h3>
              {mode === "sign"
                ? "Draw a signature"
                : mode === "extract-text"
                  ? "Open a PDF with selectable text"
                  : mode === "rotate"
                    ? "Rotate PDF pages"
                    : mode === "create"
                      ? "Start a blank document"
                      : mode === "image-to-pdf"
                        ? "One page per image"
                        : mode === "merge"
                          ? "Combine or extract pages"
                          : "Your document preview"}
            </h3>
            <p>Open a file above or create a blank page.</p>
          </div>
        )}
      </div>
      <div className="box settings">
        <div className="duo">
          <select
            aria-label="Page size"
            value={paper}
            onChange={(e) => pick(e.target.value)}
          >
            {["A4", "Letter", "Landscape"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <button
            disabled={pages.length >= 100}
            data-tour="blank"
            onClick={() => append([blank])}
          >
            + Blank page
          </button>
        </div>
        {page && (
          <>
            {mode === "pdf-to-image" && exports}
            <Extras
              key={mode}
              {...{ mode, pages, index, add }}
              rotate={(degrees, all) =>
                set(
                  pages.map((p, j) =>
                    all || j === index
                      ? { ...p, turn: ((p.turn || 0) + degrees + 360) % 360 }
                      : p,
                  ),
                )
              }
            />
            <div className="duo">
              <button data-tour="text" onClick={() => add(line("New text"))}>
                <Type />
                Add text
              </button>
              <label className="attach">
                <ImagePlus />
                Image
                <input
                  aria-label="Insert image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      run("Inserting", async () =>
                        add({
                          ...line("", 30, 30, 120),
                          picture: await picture(file),
                        }),
                      );
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            {detected.length > 0 && (
              <label>
                Edit existing text
                <select
                  data-tour="existing"
                  value=""
                  onChange={(e) => replace(detected[+e.target.value])}
                >
                  <option value="" disabled>
                    Choose a line
                  </option>
                  {detected.map((i, j) => (
                    <option key={j} value={j}>
                      {i.text.slice(0, 80)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!!page.items.length && (
              <label>
                Layers
                <select
                  value={selected}
                  onChange={(e) => select(+e.target.value)}
                >
                  <option value="-1">Select an item</option>
                  {page.items.map((i, j) => (
                    <option key={j} value={j}>
                      {j + 1}. {i.picture ? "Image" : i.text.slice(0, 32)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {item && (
              <>
                {!item.picture && (
                  <>
                    <textarea
                      aria-label="Text content"
                      value={item.text}
                      onChange={(e) => edit({ text: e.target.value })}
                    />
                    <select
                      aria-label="Font"
                      value={item.font}
                      onChange={(e) => edit({ font: e.target.value })}
                    >
                      {fonts.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </>
                )}
                <div className="duo">
                  {(["x", "y", "size"] as const).map((k) => (
                    <label key={k}>
                      {k === "size"
                        ? item.picture
                          ? "Width"
                          : "Size"
                        : k.toUpperCase()}
                      <input
                        type="number"
                        value={item[k]}
                        onChange={(e) =>
                          edit({
                            [k]: Math.max(
                              k === "size" ? 1 : 0,
                              +e.target.value,
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
                {!item.picture && (
                  <div className="duo">
                    <label>
                      Text color
                      <input
                        type="color"
                        value={item.color}
                        onChange={(e) => edit({ color: e.target.value })}
                      />
                    </label>
                    {item.cover && (
                      <label>
                        Cover color
                        <input
                          type="color"
                          value={item.paper}
                          onChange={(e) => edit({ paper: e.target.value })}
                        />
                      </label>
                    )}
                  </div>
                )}
                <div className="duo">
                  <button onClick={() => select(-1)}>Done</button>
                  <button
                    onClick={() => {
                      update(page.items.filter((_, j) => j !== selected));
                      select(-1);
                    }}
                  >
                    Remove edit
                  </button>
                </div>
              </>
            )}
            <button
              data-tour="save"
              className="btn"
              onClick={() =>
                run("Saving", async () =>
                  save(await build(pages), "mastereditor.pdf"),
                )
              }
            >
              <Download />
              Download PDF
            </button>
            <button
              onClick={() =>
                run("Extracting", async () =>
                  save(await build([page]), "page.pdf"),
                )
              }
            >
              Extract this page
            </button>
            {mode !== "pdf-to-image" && exports}
            <button
              onClick={() => {
                set([]);
                jump(0);
              }}
            >
              Close document
            </button>
          </>
        )}
        {busy && <p role="status">{busy}…</p>}
        {error && <p role="alert">{error}</p>}
        <small>
          Use Latin text. Edited pages flatten the original into an image with
          new text on top. Scans support additions only. Keep the original. This
          is not secure redaction.
        </small>
      </div>
    </fieldset>
  );
}
