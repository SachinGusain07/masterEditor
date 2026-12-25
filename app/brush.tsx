"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Minus, Plus, Hand, MousePointer2 } from "lucide-react";
export type Point = [number, number];
export type BrushMode = "Erase" | "Restore";
export type Stroke = { mode: BrushMode; points: Point[]; diameter: number };
type View = {
  rotation: number;
  mirror: boolean;
  w: number;
  h: number;
  x: number;
  y: number;
};
export function viewMatrix(width: number, height: number, s: View) {
  const swap = s.rotation % 180 !== 0,
    w = swap ? height : width,
    h = swap ? width : height;
  const sw = Math.min(w, (h * s.w) / s.h),
    sh = Math.min(h, (w * s.h) / s.w);
  return new DOMMatrix()
    .scale(1 / sw, 1 / sh)
    .translate((-(w - sw) * s.x) / 100, (-(h - sh) * s.y) / 100)
    .translate(w / 2, h / 2)
    .scale(s.mirror ? -1 : 1, 1)
    .rotate(s.rotation)
    .translate(-width / 2, -height / 2);
}
export function trace(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  original: CanvasImageSource,
  patternSet = false,
) {
  ctx.save();
  ctx.globalCompositeOperation =
    stroke.mode === "Erase" ? "destination-out" : "source-over";
  if (!patternSet)
    ctx.strokeStyle =
      stroke.mode === "Erase"
        ? "black"
        : ctx.createPattern(original, "no-repeat")!;
  ctx.lineWidth = stroke.diameter;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  const [x, y] = stroke.points[0];
  ctx.moveTo(x, y);
  ctx.lineTo(x + 0.001, y);
  for (const [a, b] of stroke.points) ctx.lineTo(a, b);
  ctx.stroke();
  ctx.restore();
}
export default function Brush({
  mode,
  diameter,
  source,
  settings,
  url,
  commit,
}: {
  mode: BrushMode;
  diameter: number;
  source: { w: number; h: number; url: string };
  settings: View;
  url?: string;
  commit: (s: Stroke) => void;
}) {
  const [zoom, scale] = useState(1),
    [pan, move] = useState(false);
  const viewport = useRef<HTMLDivElement>(null),
    drag = useRef<Point | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null),
    ring = useRef<HTMLSpanElement>(null),
    path = useRef<Stroke | null>(null),
    clean = useRef<HTMLCanvasElement | null>(null);
  const { w, h, x, y, rotation, mirror } = settings;
  useEffect(() => {
    const c = canvas.current!;
    const factor = Math.min(1, 1800 / Math.max(w, h));
    c.width = Math.max(1, Math.round(w * factor));
    c.height = Math.max(1, Math.round(h * factor));
    const image = new Image();
    image.src = source.url;
    let live = true;
    image
      .decode()
      .then(() => {
        if (!live) return;
        const bg = document.createElement("canvas");
        bg.width = c.width;
        bg.height = c.height;
        const ctx = bg.getContext("2d")!;
        ctx.setTransform(
          new DOMMatrix()
            .scale(bg.width, bg.height)
            .multiply(
              viewMatrix(source.w, source.h, { w, h, x, y, rotation, mirror }),
            ),
        );
        ctx.drawImage(image, 0, 0);
        clean.current = bg;
      })
      .catch(() => {});
    return () => {
      live = false;
      clean.current = null;
    };
  }, [source, w, h, x, y, rotation, mirror]);
  useEffect(() => {
    if (!url) return;
    let live = true;
    const image = new Image();
    image.src = url;
    image
      .decode()
      .then(() => {
        if (!live || path.current) return;
        const c = canvas.current!,
          ctx = c.getContext("2d")!;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(image, 0, 0, c.width, c.height);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [url, source]);
  function draw(e: PointerEvent<HTMLCanvasElement>, start = false) {
    if (!e.isPrimary) return;
    if (pan) {
      if (start) {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = [e.clientX, e.clientY];
      }
      if (drag.current && viewport.current) {
        viewport.current.scrollBy(
          drag.current[0] - e.clientX,
          drag.current[1] - e.clientY,
        );
        drag.current = [e.clientX, e.clientY];
      }
      return;
    }
    const c = e.currentTarget,
      r = c.getBoundingClientRect(),
      u = (e.clientX - r.left) / r.width,
      v = (e.clientY - r.top) / r.height;
    const px = (diameter * r.width) / 100;
    Object.assign(ring.current!.style, {
      display: "block",
      left: u * 100 + "%",
      top: v * 100 + "%",
      width: px + "px",
      height: px + "px",
    });
    if (start) {
      if (!clean.current) return;
      c.setPointerCapture(e.pointerId);
      const inv = viewMatrix(source.w, source.h, settings).inverse();
      path.current = {
        mode,
        diameter: (diameter * Math.hypot(inv.a, inv.b)) / 100,
        points: [],
      };
    }
    const stroke = path.current;
    if (!stroke || !clean.current) return;
    const point = viewMatrix(source.w, source.h, settings)
      .inverse()
      .transformPoint({ x: u, y: v });
    const last = stroke.points.at(-1);
    stroke.points.push([point.x, point.y]);
    const prev = last
      ? viewMatrix(source.w, source.h, settings).transformPoint({
          x: last[0],
          y: last[1],
        })
      : { x: u, y: v };
    trace(
      c.getContext("2d")!,
      {
        mode,
        diameter: (diameter * c.width) / 100,
        points: [
          [prev.x * c.width, prev.y * c.height],
          [u * c.width, v * c.height],
        ],
      },
      clean.current,
    );
  }
  function finish() {
    drag.current = null;
    if (path.current?.points.length) commit(path.current);
    path.current = null;
  }
  return (
    <div className="paint">
      <div className="zoom">
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => scale(zoom - 0.5)}
        >
          <Minus />
        </button>
        {zoom * 100}%
        <button
          aria-label="Zoom in"
          disabled={zoom >= 5}
          onClick={() => scale(zoom + 0.5)}
        >
          <Plus />
        </button>
        <button
          aria-pressed={pan}
          onClick={() => {
            ring.current!.style.display = "none";
            move(!pan);
          }}
        >
          {pan ? <MousePointer2 /> : <Hand />}
          {pan ? "Brush" : "Pan"}
        </button>
      </div>
      <div className="surface" ref={viewport}>
        <div
          style={{
            width: "min(" + zoom * 100 + "%, " + (zoom * 60 * w) / h + "vh)",
          }}
        >
          <canvas
            ref={canvas}
            aria-label="Background brush canvas"
            style={{
              touchAction: "none",
              cursor: pan ? "grab" : "crosshair",
            }}
            onPointerDown={(e) => draw(e, true)}
            onPointerMove={(e) => draw(e)}
            onPointerUp={finish}
            onPointerCancel={finish}
            onLostPointerCapture={finish}
            onPointerLeave={() => {
              ring.current!.style.display = "none";
            }}
          />
          <span ref={ring} />
        </div>
      </div>
      <small>
        {pan
          ? "Drag to move the image, then select Brush."
          : "Paint to " +
            mode.toLowerCase() +
            ". Use Undo to reverse a stroke."}
      </small>
    </div>
  );
}
