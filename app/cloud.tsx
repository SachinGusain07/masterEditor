import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { CloudDownload } from "lucide-react";
export default function Cloud({
  open,
  pdf = false,
}: {
  open: (file: File) => void;
  pdf?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [error, warn] = useState("");
  const latestOpen = useRef(open);
  useLayoutEffect(() => {
    latestOpen.current = open;
  }, [open]);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  async function get(input: HTMLInputElement) {
    warn("");
    let url: URL;
    try {
      url = new URL(input.value.trim());
      if (url.protocol !== "https:" || url.username || url.password)
        throw Error();
    } catch {
      return warn("Enter an HTTPS file link.");
    }
    if (
      ["www.dropbox.com", "dropbox.com"].includes(url.hostname) &&
      /^\/s(cl\/fi)?\//.test(url.pathname)
    ) {
      url.hostname = "dl.dropboxusercontent.com";
      url.searchParams.delete("dl");
    }
    const controller = new AbortController();
    current.current = controller;
    const timer = setTimeout(() => controller.abort(), 45000);
    setBusy(true);
    try {
      const res = await fetch(url, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok || !res.body || !res.url.startsWith("https://"))
        throw Error();
      const reader = res.body.getReader(),
        chunks: BlobPart[] = [];
      let total = 0;
      const limit = pdf ? 50000000 : 20000000;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > limit) {
          controller.abort();
          return warn("File exceeds " + limit / 1000000 + " MB.");
        }
        chunks.push(new Uint8Array(value));
      }
      const blob = new Blob(chunks),
        head = String.fromCharCode(
          ...new Uint8Array(await blob.slice(0, 12).arrayBuffer()),
        );
      const ext =
        pdf && head.startsWith("%PDF-")
          ? "pdf"
          : head.startsWith("\xff\xd8\xff")
            ? "jpeg"
            : head.startsWith("\x89PNG")
              ? "png"
              : head.startsWith("RIFF") && head.slice(8) === "WEBP"
                ? "webp"
                : "";
      if (!ext)
        return warn(
          "Unsupported file. Use a direct download link instead of a preview page.",
        );
      input.value = "";
      latestOpen.current(
        new File([blob], "import." + ext, {
          type: ext === "pdf" ? "application/pdf" : "image/" + ext,
        }),
      );
    } catch {
      warn(
        controller.signal.aborted
          ? "Import stopped."
          : "Link unavailable or blocked by the host. Download it and choose the file locally.",
      );
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }
  const input = useRef<HTMLInputElement>(null);
  return (
    <details className="cloud">
      <summary>
        <CloudDownload size={17} /> Import from cloud
      </summary>
      <p>
        Paste a direct HTTPS or shared Dropbox file link. Your browser contacts
        the host. Private files can be selected from a synced folder using the
        file picker.
      </p>
      <input
        ref={input}
        type="url"
        aria-label="Cloud file link"
        placeholder="https://…"
        autoComplete="off"
        disabled={busy}
      />
      <button
        type="button"
        className="btn"
        onClick={() => (busy ? current.current?.abort() : get(input.current!))}
      >
        {busy ? "Cancel import" : "Import file"}
      </button>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
