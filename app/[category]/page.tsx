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
    title: title + " | Master Editor",
    description,
    alternates: { canonical: "/" + c },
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
      <Cards items={tools.filter((t) => t.category === c)} />
    </section>
  );
}
