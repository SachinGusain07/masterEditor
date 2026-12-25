type ExportFile = { name: string; url: string; owned: boolean };
export const readyEvent = "mastereditor:export-ready";
export function offerDownload(file: ExportFile) {
  const event = new CustomEvent(readyEvent, { detail: file, cancelable: true });
  // If the dialog is unavailable, keep the original download working.
  if (document.dispatchEvent(event)) {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    link.click();
    if (file.owned) setTimeout(() => URL.revokeObjectURL(file.url), 30000);
  }
}
export function prepareLink(e: React.MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  const { download: name, href: url } = e.currentTarget;
  offerDownload({ name, url, owned: false });
}
export type { ExportFile };
