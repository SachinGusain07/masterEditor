import OCR from "./ocr";
import { useRef, useState } from "react";
import { line, save, type Sheet, type Item } from "./document";
export default function Extras({
  mode,
  pages,
  index,
  rotate,
  add,
}: {
  mode: string;
  pages: Sheet[];
  index: number;
  rotate: (d: number, all: boolean) => void;
  add: (i: Item) => void;
}) {
  const [all, setAll] = useState(false),
    [ink, color] = useState("#17439d"),
    [drawn, mark] = useState(false);
  const pad = useRef<HTMLCanvasElement>(null);
  const page = pages[index];
  function clear() {
    pad.current?.getContext("2d")?.clearRect(0, 0, 640, 210);
    mark(false);
  }
  const panels = {
    rotate: (
      <details open={mode === "rotate"}>
        <summary data-tour="rotate">Rotate pages</summary>
        <label>
          <input
            type="checkbox"
            checked={all}
            onChange={(e) => setAll(e.target.checked)}
          />{" "}
          All pages
        </label>
        <div className="filterPresets">
          {[-90, 90, 180].map((d, i) => (
            <button key={d} onClick={() => rotate(d, all)}>
              {["↶ Left", "↷ Right", "180°"][i]}
            </button>
          ))}
        </div>
      </details>
    ),
    sign: (
      <details open={mode === "sign"}>
        <summary data-tour="sign">Draw signature</summary>
        <canvas
          aria-label="Signature pad"
          width={640}
          height={210}
          ref={pad}
          className="signPad"
          onPointerDown={(e) => {
            const c = e.currentTarget,
              r = c.getBoundingClientRect(),
              ctx = c.getContext("2d")!;
            c.setPointerCapture(e.pointerId);
            ctx.beginPath();
            ctx.strokeStyle = ink;
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.moveTo(
              ((e.clientX - r.left) * 640) / r.width,
              ((e.clientY - r.top) * 210) / r.height,
            );
          }}
          onPointerMove={(e) => {
            const c = e.currentTarget;
            if (!c.hasPointerCapture(e.pointerId)) return;
            const r = c.getBoundingClientRect(),
              ctx = c.getContext("2d")!;
            ctx.lineTo(
              ((e.clientX - r.left) * 640) / r.width,
              ((e.clientY - r.top) * 210) / r.height,
            );
            ctx.stroke();
            mark(true);
          }}
        />
        <div className="duo">
          <input
            aria-label="Pen color"
            type="color"
            value={ink}
            onChange={(e) => color(e.target.value)}
          />
          <button onClick={clear}>Clear pad</button>
        </div>
        <button
          disabled={!drawn}
          onClick={() => {
            const img = new Image();
            img.onload = () =>
              add({
                ...line(
                  "",
                  page.w * 0.1,
                  page.h * 0.45,
                  Math.min(160, page.w * 0.5, page.h),
                ),
                picture: img,
              });
            img.src = pad.current!.toDataURL();
          }}
        >
          Insert signature
        </button>
        <small>
          Click the page to position your mark. No certificate is attached.
        </small>
      </details>
    ),
    "extract-text": (
      <details open={mode === "extract-text"}>
        <summary data-tour="extract">Extract source text</summary>
        <Extract key={index} {...{ pages, page }} />
      </details>
    ),
  };
  return (
    <div className="decorate">
      {Object.entries(panels)
        .sort(([a], [b]) => Number(b === mode) - Number(a === mode))
        .map(([name, panel]) => (
          <div key={name}>{panel}</div>
        ))}
    </div>
  );
}
function Extract({ pages, page }: { pages: Sheet[]; page: Sheet }) {
  const [output, show] = useState(""),
    [message, tell] = useState(""),
    [busy, setBusy] = useState(false);
  async function read(list: Sheet[]) {
    setBusy(true);
    show("");
    tell("Reading…");
    try {
      const strings = [];
      let length = 0;
      for (const p of list) {
        if (!p.pdf) continue;
        const content = await (await p.pdf.getPage(p.num!)).getTextContent();
        const text = content.items
          .map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : " ") : ""))
          .join("")
          .trim();
        length += text.length;
        if (length > 5000000) {
          tell("Large document. Try one page.");
          return;
        }
        strings.push(text);
      }
      const text = strings.join("\n\n").trim();
      show(text);
      tell(text ? "" : "No selectable PDF text found. Scans need OCR.");
    } catch {
      tell("Unable to read these pages.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p>
        Read embedded text before edits, or use OCR on printed scans and images.
      </p>
      <div className="duo">
        <button disabled={busy} onClick={() => read([page])}>
          Read page
        </button>
        <button disabled={busy} onClick={() => read(pages)}>
          Read all pages
        </button>
      </div>
      <OCR {...{ pages, page, show, tell, busy, setBusy }} />
      {output && (
        <>
          <textarea
            aria-label="Extracted text"
            rows={7}
            value={output}
            disabled={busy}
            onChange={(e) => show(e.target.value)}
          />
          <div className="duo">
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(output);
                  tell("Copied");
                } catch {
                  tell("Select the text to copy manually.");
                }
              }}
            >
              Copy text
            </button>
            <button
              onClick={() =>
                save(
                  new Blob([output], { type: "text/plain;charset=utf-8" }),
                  "pages.txt",
                )
              }
            >
              Download TXT
            </button>
          </div>
        </>
      )}
      <small role="status">{message}</small>
    </>
  );
}
