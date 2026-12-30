import { Ad } from "../services";
import { notFound } from "next/navigation";
import { info } from "../info";
import { categories, tools } from "../registry";
import { Cards } from "../cards";
export const dynamicParams = false;
export function generateStaticParams() {
  return [...Object.keys(categories), ...Object.keys(info)].map((category) => ({
    category,
  }));
}
type Props = { params: Promise<{ category: string }> };
async function data(p: Props) {
  const { category: c } = await p.params;
  if (!Object.hasOwn(categories, c) && !Object.hasOwn(info, c)) notFound();
  const [title, description] = info[c] ?? [
    categories[c as keyof typeof categories],
    c === "pdf"
      ? "Edit selectable text, assemble documents and export pages as images in your browser."
      : c === "exam"
        ? "Prepare portraits and signatures using your form’s pixel and file limits."
        : "Compress, resize and convert images privately in your browser.",
  ];
  return { c, title, description };
}
export async function generateMetadata(p: Props) {
  const { c, title, description } = await data(p);
  return {
    title:
      (c === "image"
        ? "Free Image Tools – Compress, Resize & Remove Backgrounds"
        : c === "pdf"
          ? "Free PDF Tools – Edit, Merge & Convert PDFs"
          : c === "exam"
            ? "Exam Photo & Signature Resizer Online"
            : title) + " | Master Editor",
    description,
    alternates: { canonical: "/" + c },
    openGraph: { title, description, url: "/" + c },
  };
}
export default async function Page(p: Props) {
  const { c, title, description } = await data(p);
  return (
    <section className="wrap content">
      <a href="/">← Home</a>
      <h1>{title}</h1>
      <p>
        {c === "contact" ? (
          <a href={"mailto:" + description}>{description}</a>
        ) : (
          description
        )}
      </p>
      {c === "about" && (
        <section className="howto">
          <h2>Tools for everyday photo and document tasks</h2>
          <p>
            Master Editor brings browser-based photo tools and PDF tools into
            one place. Use the <a href="/pdf/editor">free PDF editor</a> to
            change text or add content, the{" "}
            <a href="/image/photo-editor">free image editor</a> for captions
            and filters, or the{" "}
            <a href="/bgremover">background remover</a> for a transparent
            cutout.
          </p>
          <h2>How file processing works</h2>
          <p>
            The editors process selected files in your browser and provide a
            download for you to review. Keep the original file until you have
            checked the exported copy. PDF pages that you edit are rendered as
            a page image behind new selectable text; the PDF editor is not a
            secure redaction tool. See the{" "}
            <a href="/privacy">privacy and cookies page</a> for details about
            browser storage, cloud imports and optional services.
          </p>
        </section>
      )}
      <Cards items={tools.filter((t) => t.category === c)} />
      {Object.hasOwn(categories, c) && <Ad placement="category" />}
      {c === "image" && (
        <section className="howto">
          <h2>Free image editor and photo tools</h2>
          <p>
            Add captions, stickers or filters in the{" "}
            <a href="/image/photo-editor">free image editor</a>. For a cutout,
            remove the background first, then crop or compress the exported
            image to match the destination’s requirements.
          </p>
          <p>
            Start with the <a href="/bgremover">background remover</a> for a
            transparent PNG, the <a href="/image/crop">image cropper</a> for
            framing, or the <a href="/image/compressor">image compressor</a>
            when a site limits file size.
          </p>
          <h2>Should I compress or resize my image?</h2>
          <p>
            If a form asks for a width and height in pixels, use the{" "}
            <a href="/image/resize">image resizer</a>. If the error mentions KB
            or MB, use the <a href="/image/compressor">photo compressor</a>.
            When both limits apply, set dimensions first and check them again
            after compression.
          </p>
        </section>
      )}
      {c === "exam" && (
        <section className="howto">
          <h2>Check your application before resizing</h2>
          <p>
            Photo and signature fields may require different formats and file
            sizes. Record the minimum and maximum KB, width and height for each
            field. Follow the current notice if it requires live capture or
            restricts background changes.
          </p>
        </section>
      )}
      {c === "pdf" && (
        <section className="howto">
          <h2>Free PDF editor and document tools</h2>
          <p>
            Use the <a href="/pdf/editor">free PDF editor</a> for text
            corrections, images and signatures. Use{" "}
            <a href="/pdf/merge">Merge &amp; Split PDF</a> to arrange existing
            pages, or the <a href="/pdf/extract-text">PDF text extractor</a>
            for selectable text and OCR on scans.
          </p>
          <h2>Start with the file you have</h2>
          <p>
            Use <a href="/pdf/image-to-pdf">Image to PDF</a> for phone scans and{" "}
            <a href="/pdf/merge">Merge &amp; Split PDF</a> for existing
            documents. To share a single page as a picture, export it as PNG or
            JPG with <a href="/pdf/pdf-to-image">PDF to Image</a>.
          </p>
        </section>
      )}
    </section>
  );
}
