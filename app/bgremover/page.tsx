import Photo from "../photo";
import { Ad } from "../services";
import { base, tools } from "../registry";
import { Cards } from "../cards";
const title = tools.find((t) => t.id === "remove-background")!.title;
const description =
  "Remove a portrait or product photo background in your browser. Refine edges by hand, add a new background, or export a transparent PNG. No account or file upload is required.";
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
              name: "Free Background Remover",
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
      <h1>Free Background Remover</h1>
      <p>
        Remove the background from a portrait or product photo in your browser.
        Use automatic portrait removal, erase a plain-color background, or
        refine the cutout by hand. Add a replacement image or export a
        transparent PNG; your selected image stays on your device.
      </p>
      <section className="studio cutstudio" google-side-rail-overlap="false">
        <Photo mode="remove-background" />
      </section>
      <Ad />
      <h2>How to remove a background from a photo</h2>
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
          Choose Add background photo to place a second image behind your
          subject. Zoom and reposition it to frame the scene. For a cutout
          without a background, choose Transparent. Preview the result and
          download your image.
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
      <section className="howto">
        <h2>Which background removal method works best?</h2>
        <h3>Profile photos and portraits</h3>
        <p>
          Choose Auto remove to separate a person from a busy background. Zoom
          in around hair, ears and shoulders. If a strand disappears, select
          Restore and use a small brush. Compare the edges against a dark and a
          light background before saving.
        </p>
        <h3>Product photos and logos</h3>
        <p>
          For a product photographed against a plain wall, choose Color and
          match the wall color. Start with low tolerance. If a white label or
          another matching area disappears with the wall, paint it back with
          Restore. A patterned backdrop usually needs more careful manual
          cleanup than a single-color background.
        </p>
        <h3>Why does my transparent image have a white background?</h3>
        <p>
          Some viewers display transparent areas on white. Check the
          checkerboard in the preview, turn off the solid fill and choose PNG.
          If you need a smaller file, use the{" "}
          <a href="/image/compressor">image compressor</a> and keep PNG or WebP
          selected to preserve transparency.
        </p>
      </section>
      <section className="howto">
        <h2>What to do after removing a photo background</h2>
        <p>
          Keep transparency by downloading PNG. If the cutout is for a profile
          or product card, crop it to the frame you need with the{" "}
          <a href="/image/crop">image cropper</a>. Add a caption or frame in
          the <a href="/image/photo-editor">photo editor</a>, or reduce the
          export size with the <a href="/image/compressor">image compressor</a>.
          Check the destination’s file type and pixel limits before uploading.
        </p>
      </section>
      <h2>Related tools</h2>
      <Cards
        items={tools.filter((t) =>
          ["crop", "resize", "passport-photo", "compressor"].includes(t.id),
        )}
      />
    </article>
  );
}
