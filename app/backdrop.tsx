import { useLayoutEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { checkHeader, validPixels, type Options } from "./engine";

type Background = Options["backdrop"];
const center = { zoom: 100, x: 50, y: 50 };
export default function Backdrop({
  value,
  change,
  needsCut,
}: {
  value: Background;
  change: (value: Background) => void;
  needsCut: boolean;
}) {
  const [error, warn] = useState(""),
    [loading, wait] = useState(false);
  const request = useRef(0),
    latest = useRef(change);
  useLayoutEffect(() => {
    latest.current = change;
  }, [change]);
  useLayoutEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function pick(file?: File) {
    if (!file) return;
    const id = ++request.current;
    warn("");
    wait(true);
    try {
      if (file.size > 20000000 || !(await checkHeader(file))) throw Error();
      const image = await createImageBitmap(file);
      const ok = validPixels(image.width, image.height);
      image.close();
      if (!ok) throw Error();
      if (request.current === id) latest.current({ file, ...center });
    } catch {
      if (request.current === id)
        warn(
          "Choose a JPG, PNG or WebP up to 20 MB, 16 MP and 8,192 pixels per side.",
        );
    } finally {
      if (request.current === id) wait(false);
    }
  }
  return (
    <div className="backdropPanel">
      <label
        className="backdropPicker"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        <ImagePlus size={20} />
        {loading
          ? "Opening…"
          : value
            ? "Change background photo"
            : "Add background photo"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Choose background photo"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && <small role="alert">{error}</small>}
      {value ? (
        <>
          <small>{value.file.name}</small>
          {needsCut && (
            <small>
              The photo shows through transparent areas. Use Auto remove, Color
              or Erase if the original is still opaque.
            </small>
          )}
          {(["zoom", "x", "y"] as const).map((key, i) => {
            const title = [
              "Background zoom",
              "Horizontal position",
              "Vertical position",
            ][i];
            return (
              <label key={key}>
                <span>
                  {title}
                  <b>{value[key]}%</b>
                </span>
                <input
                  type="range"
                  aria-label={title}
                  min={i === 0 ? 100 : 0}
                  max={i === 0 ? 400 : 100}
                  value={value[key]}
                  onChange={(e) => change({ ...value, [key]: +e.target.value })}
                />
              </label>
            );
          })}
          <div className="duo">
            <button onClick={() => change({ ...value, ...center })}>
              Reset position
            </button>
            <button
              onClick={() => {
                request.current++;
                wait(false);
                warn("");
                change(undefined);
              }}
            >
              Remove photo
            </button>
          </div>
        </>
      ) : (
        <small>
          Place your own photo behind the cutout. JPG, PNG or WebP · 20 MB
        </small>
      )}
    </div>
  );
}
