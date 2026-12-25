import {
  FilePenLine,
  Files,
  FilePlus2,
  ScanLine,
  Crop,
  Stamp,
  SlidersHorizontal,
} from "lucide-react";
import {
  Shrink,
  Scaling,
  PenLine,
  ContactRound,
  FileImage,
  ImageDown,
} from "lucide-react";
export const icons = {
  FilePenLine,
  Files,
  FilePlus2,
  ScanLine,
  Crop,
  Stamp,
  SlidersHorizontal,
  Shrink,
  Scaling,
  PenLine,
  ContactRound,
  FileImage,
  ImageDown,
};
export const categories = {
  image: "Image Tools",
  exam: "Exam Tools",
  pdf: "PDF Tools",
};
export const sizes = [10, 20, 50, 100, 200];
export const maxBytes = 20000000;
const pageTitles: Record<string, string> = {
  compressor: "Free Image Compressor – Reduce JPG, PNG & WebP Size",
  resize: "Image Resizer – Resize Photos by Pixels Online",
  "signature-resizer": "Signature Resizer for Exam Forms – Resize to KB",
  "passport-photo": "Passport Size Photo Maker – Crop & Resize Online",
  "jpg-to-png": "JPG to PNG Converter – Convert JPEG Online",
  "remove-background": "Free Background Remover – Erase Photo BG Online",
  crop: "Image Cropper – Crop, Rotate & Flip Photos",
  adjust: "Online Photo Editor – Brightness, Contrast & Color",
  watermark: "Add a Text Watermark to Photos Online",
  convert: "Image Converter – JPG, PNG & WebP Online",
  editor: "Free PDF Editor – Edit PDF Text & Add Images",
  create: "Create a PDF Online – Free PDF Maker",
  "image-to-pdf": "Image to PDF Converter – Combine JPG & PNG",
  "pdf-to-image": "PDF to Image Converter – Save JPG or PNG",
  merge: "Merge & Split PDF – Combine Files or Extract Pages",
};
function tool(
  id: string,
  name: string,
  desc: string,
  icon: keyof typeof icons,
  color: string,
  tip: string,
  category: keyof typeof categories = "image",
  kb = 0,
  studio = false,
) {
  const url =
    id === "remove-background" ? "/bgremover" : "/" + category + "/" + id;
  return {
    id,
    name,
    desc,
    icon,
    color,
    tip,
    category,
    kb,
    url,
    title:
      (kb
        ? "Compress Image to " + kb + " KB Online Free"
        : pageTitles[id] || name) + " | Master Editor",
    inputs:
      category === "pdf" && id !== "image-to-pdf"
        ? ["pdf"]
        : id === "jpg-to-png"
          ? ["jpeg"]
          : ["jpeg", "png", "webp"],
    outputs:
      category === "pdf"
        ? id === "pdf-to-image"
          ? ["png", "jpeg"]
          : ["pdf"]
        : id === "jpg-to-png"
          ? ["png"]
          : ["jpeg", "webp", "png"],
    maxBytes,
    studio,
    published: true,
  };
}
export const tools = [
  tool(
    "compressor",
    "Image Compressor",
    "Compress JPG, PNG or WebP images to a smaller file size in KB.",
    "Shrink",
    "blue",
    "Choose a smaller quality setting for web photos. For a strict upload limit, also set a maximum size.",
  ),
  tool(
    "resize",
    "Image Resizer",
    "Resize images to precise pixel dimensions.",
    "Scaling",
    "purple",
    "Keep the ratio locked when making a thumbnail. Unlock it to crop to a different shape.",
  ),
  tool(
    "signature-resizer",
    "Signature Resizer",
    "Fit your signature to application form limits.",
    "PenLine",
    "green",
    "Trim blank margins before resizing. Check that both ends of the signature remain visible.",
    "exam",
  ),
  tool(
    "passport-photo",
    "Passport Photo Maker",
    "Crop and size portraits for passports and IDs.",
    "ContactRound",
    "orange",
    "Enter the pixel dimensions from your application. Position the crop so your entire head is visible.",
    "exam",
  ),
  ...sizes.map((k, i) =>
    tool(
      "compress-to-" + k + "kb",
      "Compress to " + k + " KB",
      "Compress an image to " +
        k +
        " KB or less. Check the final photo size and dimensions before downloading.",
      "ImageDown",
      ["pink", "blue", "purple", "orange", "green"][i],
      [
        "For a small signature scan, crop empty space first and check thin strokes at full size.",
        "For a form thumbnail, start with a tight portrait and check the final pixel dimensions.",
        "For a profile photo, use JPEG and inspect facial details after compression.",
        "For a scanned form, verify that small print stays legible before submitting.",
        "For a large portfolio photo, use WebP if your destination supports it.",
      ][i],
      "image",
      k,
    ),
  ),
  tool(
    "jpg-to-png",
    "JPG to PNG",
    "Convert JPEG photos into PNG files.",
    "FileImage",
    "pink",
    "PNG preserves decoded pixels at original size. It cannot recover lost JPEG detail and may increase file size.",
  ),
  tool(
    "remove-background",
    "Background Remover",
    "Cut people out of portraits or remove a solid background.",
    "ScanLine",
    "purple",
    "Use Portrait for people or select the backdrop color for product photos. Save a transparent PNG to reuse the cutout.",
    "image",
    0,
    true,
  ),
  tool(
    "crop",
    "Image Cropper",
    "Crop, rotate and mirror photos before export.",
    "Crop",
    "blue",
    "Choose a square or landscape crop and shift its center to keep your subject in view.",
    "image",
    0,
    true,
  ),
  tool(
    "adjust",
    "Photo Adjustments",
    "Tune brightness, contrast and saturation.",
    "SlidersHorizontal",
    "green",
    "Lower saturation for monochrome or lift brightness on a dark scan. Compare details before saving.",
    "image",
    0,
    true,
  ),
  tool(
    "watermark",
    "Image Watermark",
    "Add a custom text mark to photos.",
    "Stamp",
    "orange",
    "Set a short credit, color and opacity. Position the mark away from important details.",
    "image",
    0,
    true,
  ),
  tool(
    "convert",
    "Image Converter",
    "Convert JPEG, PNG and WebP images.",
    "FileImage",
    "pink",
    "Use WebP for compact web images or PNG to preserve transparent areas.",
    "image",
    0,
    true,
  ),
  tool(
    "editor",
    "PDF Editor",
    "Edit PDF text, insert images and add notes.",
    "FilePenLine",
    "pink",
    "Choose a detected text line, type a replacement and check its position. Edited pages flatten their original content. New text stays selectable.",
    "pdf",
    0,
    true,
  ),
  tool(
    "create",
    "Create PDF",
    "Build a new document with custom text and images.",
    "FilePlus2",
    "blue",
    "Start with a blank page, place a heading and add more pages for longer documents.",
    "pdf",
    0,
    true,
  ),
  tool(
    "image-to-pdf",
    "Image to PDF",
    "Combine JPG, PNG and WebP photos in a PDF.",
    "FileImage",
    "orange",
    "Select multiple images in reading order. Move pages to arrange scans before downloading.",
    "pdf",
    0,
    true,
  ),
  tool(
    "pdf-to-image",
    "PDF to Image",
    "Save PDF pages as PNG or JPG, individually or as a ZIP.",
    "ImageDown",
    "green",
    "Pick a page and resolution. Use PNG for sharp lettering or JPEG for photographs.",
    "pdf",
    0,
    true,
  ),
  tool(
    "merge",
    "Merge & Split PDF",
    "Combine PDFs, extract pages and organize documents.",
    "Files",
    "purple",
    "Append documents, move or delete pages and export the whole file or a single page.",
    "pdf",
    0,
    true,
  ),
];
export type Tool = (typeof tools)[number];
export const featured = [0, 10, 15, 17, 1, 2, 3, 18].map((i) => tools[i]);
export const base =
  process.env.NEXT_PUBLIC_SITE_URL || "https://mastereditor.in";
export function match(query: string) {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return [
    tool(
      "master-editor",
      "Master Editor",
      "All-in-one image editor, photo and PDF studio",
      "SlidersHorizontal",
      "blue",
      "",
    ),
    ...tools,
  ]
    .map((t) =>
      t.id === "master-editor" ? { ...t, url: "/master-editor" } : t,
    )
    .filter((t) =>
      query
        .trim()
        .split(/\s+/)
        .every((word) =>
          clean(
            t.name +
              (t.id === "compressor"
                ? " photo compressor reduce image file size"
                : "") +
              " " +
              t.category +
              " " +
              t.desc +
              (t.id === "remove-background"
                ? " bgremover image bg remover erase restore cutout transparent png"
                : "") +
              " " +
              (t.kb ? "photo compress image" : ""),
          ).includes(clean(word)),
        ),
    );
}
