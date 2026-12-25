import { useState } from "react";
import { type Art, type Layer } from "./artwork";
const stickers = ["★", "♥", "✔", "➜", "✦", "☀", "●", "◆"];
export default function Decorate({
  art,
  change,
  active,
  select,
}: {
  art: Art;
  change: (a: Art) => void;
  active: number;
  select: (i: number) => void;
}) {
  const [ink, setInk] = useState("#ffbd25");
  const layer = art.layers[active];
  function add(text: string, sticker = false) {
    if (art.layers.length >= 12) return;
    const item: Layer = {
      text,
      x: 50,
      y: sticker ? 30 : 70,
      color: sticker ? ink : "#ffffff",
      font: sticker ? "Sticker" : "Sans",
      angle: 0,
      shadow: true,
      scale: sticker ? 18 : 8,
    };
    select(art.layers.length);
    change({ ...art, layers: [...art.layers, item] });
  }
  function edit(p: Partial<Layer>) {
    if (p.color) setInk(p.color);
    change({
      ...art,
      layers: art.layers.map((l, i) => (i === active ? { ...l, ...p } : l)),
    });
  }
  return (
    <div className="decorate">
      <div className="duo">
        <strong>Layers · {art.layers.length}/12</strong>
        <button
          disabled={art.layers.length >= 12}
          onClick={() => add("Your text")}
        >
          + Add text
        </button>
      </div>
      <div className="stickerRow">
        {stickers.map((v) => (
          <button
            key={v}
            aria-label={"Add sticker " + v}
            disabled={art.layers.length >= 12}
            onClick={() => add(v, true)}
          >
            {v}
          </button>
        ))}
      </div>
      {art.layers.length > 0 && (
        <label>
          Selected layer
          <select
            value={layer ? active : -1}
            onChange={(e) => select(+e.target.value)}
          >
            <option value="-1">Choose a layer</option>
            {art.layers.map((l, i) => (
              <option key={i} value={i}>
                {i + 1}. {l.text.slice(0, 22)}
              </option>
            ))}
          </select>
        </label>
      )}
      {layer && (
        <>
          <small>Tap the preview to move this layer.</small>
          {layer.font !== "Sticker" && (
            <textarea
              aria-label="Photo caption"
              rows={2}
              maxLength={180}
              value={layer.text}
              onChange={(e) => edit({ text: e.target.value })}
            />
          )}
          <div className="duo">
            {layer.font !== "Sticker" && (
              <label>
                Typeface
                <select
                  value={layer.font}
                  onChange={(e) =>
                    edit({ font: e.target.value as Layer["font"] })
                  }
                >
                  <option>Sans</option>
                  <option>Serif</option>
                  <option>Mono</option>
                </select>
              </label>
            )}
            <label>
              Layer color
              <input
                type="color"
                value={layer.color}
                onChange={(e) => edit({ color: e.target.value })}
              />
            </label>
          </div>
          {(["scale", "angle", "x", "y"] as const).map((k, i) => (
            <label key={k}>
              {["Size", "Angle", "Horizontal", "Vertical"][i]} · {layer[k]}
              {k === "angle" ? "°" : "%"}
              <input
                type="range"
                value={layer[k]}
                min={k === "scale" ? 2 : k === "angle" ? -180 : 0}
                max={k === "scale" ? 55 : k === "angle" ? 180 : 100}
                onChange={(e) => edit({ [k]: +e.target.value })}
              />
            </label>
          ))}
          <div className="duo">
            <label>
              <input
                type="checkbox"
                checked={layer.shadow}
                onChange={() => edit({ shadow: !layer.shadow })}
              />{" "}
              Shadow
            </label>
            <button
              onClick={() => {
                change({
                  ...art,
                  layers: art.layers.filter((_, i) => i !== active),
                });
                select(-1);
              }}
            >
              Delete layer
            </button>
          </div>
        </>
      )}
      <div className="duo">
        <label>
          Frame · {art.border}%
          <input
            type="range"
            value={art.border}
            min="0"
            max="12"
            onChange={(e) => change({ ...art, border: +e.target.value })}
          />
        </label>
        <label>
          Frame color
          <input
            type="color"
            value={art.color}
            onChange={(e) => change({ ...art, color: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
}
