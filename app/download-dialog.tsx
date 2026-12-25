"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, X } from "lucide-react";
import { readyEvent, type ExportFile } from "./download";

function promotion() {
  const name = process.env.NEXT_PUBLIC_SPONSOR_NAME?.trim();
  const message = process.env.NEXT_PUBLIC_SPONSOR_MESSAGE?.trim();
  const url = process.env.NEXT_PUBLIC_SPONSOR_URL?.trim();
  if (
    name &&
    message &&
    url &&
    URL.canParse(url) &&
    new URL(url).protocol === "https:"
  ) {
    return { name, message, url, external: true };
  }
  return null;
}

export default function DownloadDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useRef<ExportFile | null>(null);
  const [file, setFile] = useState<ExportFile | null>(null);
  useEffect(() => {
    function open(event: Event) {
      const modal = dialog.current;
      if (!modal?.showModal || modal.open) return;
      const item = (event as CustomEvent<ExportFile>).detail;
      if (!item?.url?.startsWith("blob:")) return;
      modal.showModal();
      event.preventDefault();
      current.current = item;
      setFile(item);
    }
    document.addEventListener(readyEvent, open);
    return () => {
      document.removeEventListener(readyEvent, open);
      const item = current.current;
      if (item?.owned) URL.revokeObjectURL(item.url);
    };
  }, []);
  function close() {
    const item = current.current;
    if (item?.owned) setTimeout(() => URL.revokeObjectURL(item.url), 30000);
    current.current = null;
    setFile(null);
  }
  const sponsor = promotion();
  const pdf = file?.name.endsWith(".pdf");
  return (
    <dialog
      ref={dialog}
      className="downloadDialog"
      aria-labelledby="exportHeading"
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="exportBody">
        <button
          aria-label="Cancel download"
          className="cancelExport"
          onClick={() => dialog.current?.close()}
        >
          <X size={19} />
        </button>
        <strong id="exportHeading">Your file is ready</strong>
        <p>{file?.name}</p>
        <aside className="exportPromo" aria-label="Advertisement">
          <small>{sponsor ? "Advertisement" : "Master Editor promotion"}</small>
          <strong>
            {sponsor?.name ??
              (pdf ? "Turn PDF pages into images" : "Create a PDF from photos")}
          </strong>
          <p>
            {sponsor?.message ??
              (pdf
                ? "Export one page as a picture or save every page in a ZIP."
                : "Combine your images into one document and arrange pages in your browser.")}
          </p>
          <a
            href={
              sponsor?.url ?? (pdf ? "/pdf/pdf-to-image" : "/pdf/image-to-pdf")
            }
            target="_blank"
            rel="sponsored noopener noreferrer"
          >
            {sponsor ? "Visit sponsor" : "Explore tool"}
            <ArrowUpRight size={15} />
          </a>
        </aside>
        <a
          className="btn saveExport"
          href={file?.url}
          download={file?.name}
          onClick={() => dialog.current?.close()}
        >
          <Download size={18} />
          Save file
        </a>
      </div>
    </dialog>
  );
}
