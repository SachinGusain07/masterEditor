import { IntentGuide, ToolGuide } from "../../guides";
import Studio from "../../studio";
import { notFound } from "next/navigation";
import { tools, base, categories } from "../../registry";
import Editor from "../../editor";
import { Cards } from "../../cards";
import { Ad } from "../../services";
const summaries: Record<string, string> = {
  editor:
    "Edit PDF text online, add images, sign and rotate pages. Preview changes and download a PDF in your browser without uploading your document.",
  "photo-editor":
    "Edit photos online for free. Add text to a photo, move stickers, adjust colors and apply frames or filters. Download a JPG, PNG or WebP.",
  rotate:
    "Rotate a PDF left, right or 180 degrees. Fix one sideways page or turn the entire document, preview the result and download your PDF.",
  sign: "Sign a PDF online. Draw a visible signature or use your P12 or PFX certificate to digitally sign a final PDF in your browser.",
  "extract-text":
    "Convert PDF to text online. Read scanned PDFs and photos with English or Hindi OCR, correct errors and save a TXT file.",
};
const related: Record<string, string[]> = {
  editor: ["sign", "rotate", "extract-text", "merge"],
  sign: ["editor", "create", "merge", "rotate"],
  rotate: ["merge", "editor", "pdf-to-image", "extract-text"],
  "extract-text": ["editor", "pdf-to-image", "rotate", "merge"],
  "photo-editor": ["remove-background", "crop", "watermark", "compressor"],
  compressor: [
    "resize",
    "photo-editor",
    "compress-to-20kb",
    "remove-background",
  ],
};
type Props = { params: Promise<{ category: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return tools
    .filter((t) => t.url !== "/bgremover")
    .map((t) => ({ category: t.category, slug: t.id }));
}
async function lookup({ params }: Props) {
  const { category, slug } = await params;
  return (
    tools.find((t) => t.category === category && t.id === slug) ?? notFound()
  );
}
export async function generateMetadata(p: Props) {
  const t = await lookup(p),
    title = t.title,
    description =
      summaries[t.id] ||
      (t.id === "compressor"
        ? "Use the free image compressor to reduce JPG, PNG or WebP file size. Choose a KB limit, compare photo quality and download the result in your browser."
        : t.kb
          ? "Compress an image to " + t.kb + " KB or less. " + t.tip
          : t.desc + " " + t.tip);
  return {
    title,
    description,
    alternates: { canonical: t.url },
    openGraph: { title, description, url: t.url },
    twitter: { card: "summary_large_image", title, description },
  };
}
export default async function Page(p: Props) {
  const t = await lookup(p),
    exam = t.category === "exam",
    png = t.id === "jpg-to-png";
  const crumbs = [
    ["Home", "/"],
    [categories[t.category], "/" + t.category],
    [t.name, t.url],
  ];
  return (
    <article className="wrap content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name:
                t.id === "editor"
                  ? "Free PDF Editor"
                  : t.id === "photo-editor"
                    ? "Free Image Editor"
                    : t.name,
              url: base + t.url,
              applicationCategory:
                t.category === "pdf"
                  ? "BusinessApplication"
                  : "MultimediaApplication",
              description: t.desc,
              featureList: t.tip,
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map(([name, url], i) => ({
                "@type": "ListItem",
                name,
                item: base + url,
                position: i + 1,
              })),
            },
          ]),
        }}
      />
      <div className="crumb">
        {crumbs.map(([name, url]) => (
          <a key={url} href={url}>
            {name}
          </a>
        ))}
      </div>
      <h1>
        {t.id === "editor"
          ? "Free PDF Editor"
          : t.id === "photo-editor"
            ? "Free Image Editor"
            : t.name}
      </h1>
      <p>
        {t.desc}{" "}
        {exam
          ? "Use the current requirements from your application. No official presets are applied."
          : ""}
      </p>
      {t.studio ? (
        <Studio initial={t.id} />
      ) : (
        <>
          <a className="studioLink" href="/master-editor">
            Open Master Editor ↗
          </a>
          <Editor tool={t} />
        </>
      )}
      <Ad />
      <h2>
        {t.kb
          ? "How to compress an image to " + t.kb + " KB"
          : "How to use " + t.name}
      </h2>
      <ol className="list-decimal pl-6">
        <li>
          {t.category === "pdf" ? (
            t.id === "create" ? (
              "Choose a page size and start a blank document."
            ) : (
              "Choose your source files in the editor."
            )
          ) : (
            <>
              Select a {t.inputs.join(", ").toUpperCase()} image from your
              device.
            </>
          )}
        </li>
        <li>{t.tip}</li>
        <li>
          {t.category === "pdf"
            ? "Export"
            : png
              ? "Convert"
              : exam
                ? "Resize"
                : "Process"}{" "}
          the file, check the result and download it.
        </li>
      </ol>
      <ToolGuide tool={t} />
      <IntentGuide toolId={t.id} />
      <h2>Frequently asked questions</h2>
      {t.studio ? (
        <details>
          <summary>
            {t.category === "pdf"
              ? "Can I edit scanned pages?"
              : "How do I review the export?"}
          </summary>
          <p>
            {t.category === "pdf"
              ? "Scans have no selectable text. You can add text and images, but automatic recognition is unavailable. Keep the original document."
              : "Drag the divider to compare the original and the latest output. Check the measured size before saving."}
          </p>
        </details>
      ) : (
        <details>
          <summary>
            {t.kb
              ? "Will the result be exactly " + t.kb + " KB?"
              : exam
                ? "Will my application accept the photo?"
                : png
                  ? "Will PNG restore lost detail?"
                  : "Can I change the aspect ratio?"}
          </summary>
          <p>
            {t.kb
              ? "The default ceiling is " +
                t.kb * 1000 +
                " bytes. Your file may be smaller. KiB uses 1,024 bytes per unit."
              : exam
                ? "Check your form’s format, background and size rules. Master Editor is independent and is not affiliated with government recruitment organizations."
                : png
                  ? "No. PNG prevents further lossy encoding but cannot undo earlier compression."
                  : "Unlock the ratio and enter both dimensions. Adjust the crop position to keep your subject visible."}
          </p>
        </details>
      )}
      <details>
        <summary>What happens to my file?</summary>
        <p>
          {t.category === "pdf" ? (
            "PDF pages are processed locally. Password-protected documents are unsupported. Editing can invalidate signatures."
          ) : (
            <>
              Your browser processes a single still image locally. Canvas
              exports omit original metadata. Transparency becomes a solid
              background in JPEG. Inputs are limited to 8,192 pixels per side.
            </>
          )}
        </p>
      </details>
      <Ad placement="article" />
      <h2>Related tools</h2>
      <Cards
        items={
          related[t.id]
            ? tools.filter((i) => related[t.id].includes(i.id))
            : tools
                .filter(
                  (i) =>
                    i !== t &&
                    (t.category === "pdf"
                      ? i.category === "pdf"
                      : [
                          t.kb ? "resize" : "compress-to-20kb",
                          "compressor",
                          "signature-resizer",
                          "passport-photo",
                          "jpg-to-png",
                        ].includes(i.id)),
                )
                .slice(0, 4)
        }
      />
    </article>
  );
}
