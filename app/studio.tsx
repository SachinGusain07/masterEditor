"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { tools } from "./registry";
import {
  Palette,
  RotateCw,
  FileText,
  Signature,
  Zap,
  Scaling,
  Crop,
  ScanLine,
  SlidersHorizontal,
  Stamp,
  FilePenLine,
  FilePlus2,
  Images,
  FileImage,
  Files,
  ShieldCheck,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { CirclePlay } from "lucide-react";
import Tour from "./tour";
import Photo from "./photo";
const Pdf = dynamic(() => import("./pdf"), {
  ssr: false,
  loading: () => <p>Opening PDF editor…</p>,
});
const menu = [
  ["compressor", "Compress", Zap],
  ["photo-editor", "Photo editor", Palette],
  ["resize", "Resize", Scaling],
  ["crop", "Crop & rotate", Crop],
  ["remove-background", "Remove BG", ScanLine],
  ["adjust", "Adjust colors", SlidersHorizontal],
  ["watermark", "Watermark", Stamp],
  ["convert", "Convert", RefreshCw],
  ["editor", "Edit PDF", FilePenLine],
  ["sign", "Sign PDF", Signature],
  ["rotate", "Rotate PDF", RotateCw],
  ["extract-text", "PDF to text", FileText],
  ["create", "Create PDF", FilePlus2],
  ["image-to-pdf", "Image to PDF", Images],
  ["pdf-to-image", "PDF to image", FileImage],
  ["merge", "Merge & split", Files],
] as const;
const boundary = menu.findIndex(([id]) => id === "editor");
export default function Studio({
  initial = "compressor",
}: {
  initial?: string;
}) {
  const [mode, choose] = useState(initial),
    [seen, visit] = useState([initial]);
  const [touring, tour] = useState(false);
  const groups = [
    { title: "Image tools", items: menu.slice(0, boundary) },
    { title: "PDF tools", items: menu.slice(boundary) },
  ];
  if (tools.find((t) => t.id === initial)?.category === "pdf") groups.reverse();
  const [transfer, send] = useState<File>();
  const current = tools.find((t) => t.id === mode)!,
    pdf = current.category === "pdf";
  return (
    <section className="studio" google-side-rail-overlap="false">
      <aside className="rail box">
        {groups.map(({ title, items }) => (
          <div key={title}>
            <h3>{title}</h3>
            {items.map(([id, name, Icon]) => (
              <button
                key={id}
                aria-pressed={id === mode}
                onClick={() => {
                  tour(false);
                  choose(id);
                  if (!seen.includes(id)) visit([...seen, id]);
                }}
              >
                <Icon />
                {name}
              </button>
            ))}
          </div>
        ))}
        <small>
          <ShieldCheck />
          Files stay on device
        </small>
      </aside>
      <div className="desk">
        <div className="deskhead">
          {initial === "compressor" ? (
            <h1>
              Master Editor <span> / {current.name}</span>
            </h1>
          ) : (
            <strong>{current.name}</strong>
          )}
          <button
            className="learnEditor"
            aria-haspopup="dialog"
            onClick={() => tour(true)}
          >
            <CirclePlay size={18} />
            Learn how this editor works
          </button>
          <a
            href={
              initial === mode && initial !== "compressor"
                ? "/master-editor"
                : current.url
            }
          >
            {initial === mode && initial !== "compressor"
              ? "Master Editor"
              : "Standalone tool"}{" "}
            <ArrowUpRight size={15} />
          </a>
        </div>
        {seen.some((id) =>
          menu.slice(0, boundary).some((m) => m[0] === id),
        ) && (
          <div hidden={pdf}>
            <Photo
              send={(file) => {
                send(file);
                choose("image-to-pdf");
                visit((old) =>
                  old.includes("image-to-pdf") ? old : [...old, "image-to-pdf"],
                );
              }}
              mode={pdf ? "" : mode}
              key="photo"
            />
          </div>
        )}
        {seen.some((id) => menu.slice(boundary).some((m) => m[0] === id)) && (
          <div hidden={!pdf}>
            <Pdf
              touring={touring && pdf}
              transfer={transfer}
              clear={() => send(undefined)}
              mode={pdf ? mode : ""}
            />
          </div>
        )}
      </div>
      {touring && (
        <Tour key={mode} mode={mode} pdf={pdf} close={() => tour(false)} />
      )}
    </section>
  );
}
