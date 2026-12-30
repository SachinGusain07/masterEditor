import { Finder } from "./nav";
import { Zap, UserRoundCheck, ShieldCheck, PanelsTopLeft } from "lucide-react";
import { Ad } from "./services";
import { FileText } from "lucide-react";
import { ArrowRight, Flame, GraduationCap, Images } from "lucide-react";

import { Cards } from "./cards";
import { tools, featured, categories, base } from "./registry";
import Reveal from "./reveal";
export const metadata = {
  title: "Free PDF Editor, Image Editor & Background Remover | Master Editor",
  description:
    "Use a free PDF editor and image editor in your browser. Edit PDF text, remove photo backgrounds, compress and resize images. No sign-up or file uploads.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Free PDF Editor, Image Editor & Background Remover | Master Editor",
    description:
      "Edit PDF text and photos, remove image backgrounds, and compress pictures in your browser. No sign-up required.",
    url: "/",
  },
};
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            ["WebSite", "Organization"].map((type) => ({
              "@context": "https://schema.org",
              "@type": type,
              name: "Master Editor",
              url: base,
            })),
          ),
        }}
      />
      <Reveal />
      <section className="hero">
        <div className="art" aria-hidden="true" />
        <h1>
          Free PDF editor and image editor
          <br />
          <span>with a background remover.</span>
        </h1>
        <p>
          Edit photos and PDF text, remove image backgrounds, and compress
          pictures in your browser. Your files stay on your device.
        </p>
        <Finder />
        <div className="trust">
          <span>
            <Zap />
            100% free
          </span>
          <span>
            <UserRoundCheck />
            No sign-up
          </span>
          <span>
            <ShieldCheck />
            Private processing
          </span>
        </div>
      </section>
      <div className="wrap">
        <section className="popular">
          <div className="line">
            <h2>
              <Flame color="#ff753a" fill="#ffede1" />
              Choose an editor
            </h2>
            <a href="#tools">
              View all tools <ArrowRight size={17} />
            </a>
          </div>
          <p>
            Use the <a href="/pdf/editor">free PDF editor</a> to correct text
            or add images, the <a href="/image/photo-editor">free image editor</a>
            to add captions and filters, or the{" "}
            <a href="/bgremover">free background remover</a> to make a
            transparent cutout.
          </p>
          <Cards items={featured} />
        </section>
        <a className="masterCall" href="/master-editor">
          <PanelsTopLeft />
          <div>
            <strong>Master Editor</strong>
            <p>Switch between image and PDF tools in one workspace.</p>
          </div>
          <span>
            Open editor <ArrowRight />
          </span>
        </a>
        <Ad placement="home" />
        <section id="tools">
          <h2>All Tools</h2>
          {Object.entries(categories).map(([c, label]) => (
            <div key={c} className="group">
              <a href={"/" + c}>
                {c === "image" ? (
                  <Images />
                ) : c === "pdf" ? (
                  <FileText />
                ) : (
                  <GraduationCap />
                )}
                {label}
                <ArrowRight size={18} />
              </a>
              <div>
                {tools
                  .filter((t) => t.category === c)
                  .map((t) => (
                    <a href={t.url} key={t.id}>
                      {t.action}
                    </a>
                  ))}
              </div>
            </div>
          ))}
        </section>
        <Ad placement="guides" />
        <section id="guides">
          <h2>Quick guides</h2>
          <details>
            <summary>Which is the best editor for my task?</summary>
            <p>
              For a photo that exceeds an upload limit, use the{" "}
              <a href="/image/compressor">free image compressor</a>. For a
              transparent profile picture, start with the{" "}
              <a href="/bgremover">image BG remover</a>. If you need to crop
              photos, add a watermark and assemble a PDF in one session, open{" "}
              <a href="/master-editor">Master Editor</a>.
            </p>
          </details>
          <details>
            <summary>How do I change existing text in a PDF?</summary>
            <p>
              Open the <a href="/pdf/editor">PDF editor</a> and choose a line
              under Edit existing text. Replace the wording, adjust size and
              cover color, then inspect nearby letters at 200% zoom. The export
              keeps your new text selectable. Other original text on the edited
              page becomes part of a background image. Scans require manual
              additions.
            </p>
          </details>
          <details>
            <summary>How do I make a transparent profile photo?</summary>
            <p>
              In <a href="/bgremover">Background Remover</a>, upload a portrait
              and click Auto remove. Use Erase and Restore for fine details.
              Inspect hair and shoulders with the preview slider. For a solid
              backdrop, try Color and adjust tolerance. Export PNG with the
              replacement color turned off to keep transparency.
            </p>
          </details>
          <details>
            <summary>How can I combine phone scans into one PDF?</summary>
            <p>
              Choose A4 or Letter in{" "}
              <a href="/pdf/image-to-pdf">Image to PDF</a> before selecting the
              scans. Each image fits on its own sheet. Reorder with Move up and
              Move down, check the page count, then download the PDF. To share
              individual pages, use <a href="/pdf/pdf-to-image">PDF to Image</a>
              .
            </p>
          </details>
          <details>
            <summary>How do I fit a photo under a size limit?</summary>
            <p>
              Open <a href="/image/compressor">Image Compressor</a>, choose your
              file, set the maximum KB and process. Compare the result with the
              original and check the pixel dimensions before downloading.
            </p>
          </details>
          <details>
            <summary>How do I prepare a signature for an exam?</summary>
            <p>
              Scan dark ink on plain paper. In{" "}
              <a href="/exam/signature-resizer">Signature Resizer</a>, enter the
              dimensions and file limits listed on your form. Check every stroke
              in the preview.
            </p>
          </details>
          <h2>Frequently asked questions</h2>
          <details>
            <summary>Where are my files processed?</summary>
            <p>
              Your browser processes files on your device. Replace the file or
              close the tab to release the working copy.
            </p>
          </details>
          <details>
            <summary>Do I need an account?</summary>
            <p>All current tools are free to use without registration.</p>
          </details>
        </section>
      </div>
    </>
  );
}
