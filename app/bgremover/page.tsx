import Photo from "../photo";
import { Ad } from "../services";
import { base, tools } from "../registry";
import { Cards } from "../cards";
const title = "Free Background Remover – Auto & Manual Eraser | Master Editor";
const description =
  "Remove portrait backgrounds in your browser. Use erase and restore brushes for precise edge cleanup and download a transparent PNG without signing up.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/bgremover" },
  openGraph: { title, description, url: "/bgremover" },
};
export default function Remover() {
  return (
    <article className="wrap content cutpage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Background Remover",
              url: base + "/bgremover",
              description,
              operatingSystem: "Any",
              applicationCategory: "MultimediaApplication",
              offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                "Home",
                "Image Tools",
                "Background Remover",
              ].map((name, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: base + ["/", "/image", "/bgremover"][i],
              })),
            },
          ]),
        }}
      />
      <div className="crumb">
        <a href="/">Home</a>
        <a href="/image">Image Tools</a>
        <a href="/bgremover">Background Remover</a>
      </div>
      <h1>Background Remover</h1>
      <p>
        Remove a portrait background automatically or paint out any area by
        hand.
      </p>
      <section className="studio cutstudio">
        <Photo mode="remove-background" />
      </section>
      <Ad />
      <h2>How to remove a background</h2>
      <ol className="list-decimal pl-6">
        <li>
          Upload a JPG, PNG or WebP. Choose Auto remove for people or Color for
          a uniform backdrop.
        </li>
        <li>
          Select Erase to paint away the background. Select Restore to bring
          back missing hair, clothing or edges. Zoom in and reduce the brush
          size for details.
        </li>
        <li>
          Choose PNG and leave the solid background off for transparency. Check
          the result before downloading.
        </li>
      </ol>
      <details>
        <summary>
          Can I remove the background without automatic processing?
        </summary>
        <p>
          Yes. Start with Erase on the original image. Undo reverses a stroke.
          Clear brush edits keeps any automatic mask.
        </p>
      </details>
      <details>
        <summary>Why do some edges need cleanup?</summary>
        <p>
          The portrait model estimates a person’s outline and can miss fine
          details. For products, try Color or the manual brush. Matching colors
          inside the subject may also disappear, so restore those areas by hand.
        </p>
      </details>
      <h2>Related tools</h2>
      <Cards
        items={tools.filter((t) =>
          ["crop", "resize", "passport-photo", "compressor"].includes(t.id),
        )}
      />
    </article>
  );
}
