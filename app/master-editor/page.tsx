import Studio from "../studio";
import { Ad } from "../services";
import { base, tools } from "../registry";
const title = "Master Editor – All-in-One Image & PDF Editor";
const description =
  "Compress, crop and remove backgrounds, then turn images into PDF pages. Edit text and organize documents in one private browser workspace.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/master-editor" },
  openGraph: { title, description, url: "/master-editor" },
};
export default function Workspace() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Master Editor",
            url: base + "/master-editor",
            description,
            operatingSystem: "Any",
            applicationCategory: "MultimediaApplication",
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          }),
        }}
      />
      <Studio />
      <Ad placement="master" />
      <section className="wrap group">
        <h2>From photo to PDF</h2>
        <p>
          Choose an image, apply your edits, then select Add result to PDF.
          Insert it as a page, add text and download the document. Use the
          sidebar to switch tools without leaving this session.
        </p>
        <div>
          {tools
            .filter((t) => t.studio)
            .map((t) => (
              <a key={t.id} href={t.url}>
                {t.name}
              </a>
            ))}
        </div>
      </section>
    </>
  );
}
