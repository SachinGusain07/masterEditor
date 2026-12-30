import {
  Palette,
  RotateCw,
  FileText,
  Signature,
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
  Palette,
  RotateCw,
  FileText,
  Signature,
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
  "remove-background": "Free Background Remover – Remove Photo Background Online",
  crop: "Image Cropper – Crop, Rotate & Flip Photos",
  adjust: "Adjust Photo Brightness, Contrast & Color Online",
  "photo-editor": "Free Image Editor – Add Text, Stickers & Filters",
  rotate: "Rotate PDF Pages Online – Left, Right or 180°",
  "extract-text": "PDF to Text – Extract and Copy PDF Text Online",
  sign: "Sign PDF Online – Draw Your Signature for Free",
  watermark: "Add a Text Watermark to Photos Online",
  convert: "Image Converter – JPG, PNG & WebP Online",
  editor: "Free PDF Editor Online – Edit Text & Add Images",
  create: "Create a PDF Online – Free PDF Maker",
  "image-to-pdf": "Image to PDF Converter – Combine JPG & PNG",
  "pdf-to-image": "PDF to Image Converter – Save JPG or PNG",
  merge: "Merge & Split PDF – Combine Files or Extract Pages",
};
// Short directory labels are also exact-match shortcuts in the tool finder.
const actions: Record<string, string> = {
  "master-editor": "Master Editor",
  "photo-editor": "Edit photo",
  rotate: "Rotate PDF",
  "extract-text": "PDF to text",
  sign: "Sign PDF",
  compressor: "Compress image",
  resize: "Resize photo",
  "signature-resizer": "Resize signature",
  "passport-photo": "Passport photo",
  "jpg-to-png": "JPG to PNG",
  "remove-background": "Remove BG",
  crop: "Crop photo",
  adjust: "Adjust colors",
  watermark: "Add watermark",
  convert: "Convert image",
  editor: "Edit PDF",
  create: "Make PDF",
  "image-to-pdf": "JPG to PDF",
  "pdf-to-image": "PDF to JPG",
  merge: "Merge or split PDF",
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
    action: kb ? "Compress to " + kb + " KB" : (actions[id] ?? name),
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
        ? id === "extract-text"
          ? ["txt"]
          : id === "pdf-to-image"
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
    "Reduce photo size in KB for JPG, PNG and WebP files.",
    "Shrink",
    "blue",
    "Choose a smaller quality setting for web photos. For a strict upload limit, also set a maximum size.",
  ),
  tool(
    "resize",
    "Image Resizer",
    "Change image size by setting the width and height in pixels.",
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
    "Remove the background from a photo and save a transparent PNG.",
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
    "Edit PDF text, draw a signature, rotate pages and add images.",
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
    "Make a PDF from scratch with text and pictures.",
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
    "Turn one photo or several pictures into a PDF.",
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
    "Join PDF files, split pages or change their order.",
    "Files",
    "purple",
    "Append documents, move or delete pages and export the whole file or a single page.",
    "pdf",
    0,
    true,
  ),
  tool(
    "photo-editor",
    "Photo Editor",
    "Add text, stickers, filters and frames to photos in your browser.",
    "Palette",
    "purple",
    "Choose a filter, add a caption or sticker and position it on the photo. Save as JPG, PNG or WebP.",
    "image",
    0,
    true,
  ),
  tool(
    "rotate",
    "Rotate PDF",
    "Turn one PDF page or the whole document without reprinting it.",
    "RotateCw",
    "blue",
    "Choose a direction, check the preview and download the corrected PDF.",
    "pdf",
    0,
    true,
  ),
  tool(
    "extract-text",
    "PDF Text Extractor",
    "Copy PDF text or use English and Hindi OCR for scanned pages.",
    "FileText",
    "green",
    "Extract the current page or the whole PDF. Check the reading order before saving the text.",
    "pdf",
    0,
    true,
  ),
  tool(
    "sign",
    "Sign PDF",
    "Draw a signature or sign a final PDF with a P12 or PFX certificate.",
    "Signature",
    "orange",
    "Use your finger or mouse to sign. Place the signature on the page, adjust its width and save the PDF.",
    "pdf",
    0,
    true,
  ),
];
export type Tool = (typeof tools)[number];
export const featured = [
  "compressor",
  "remove-background",
  "editor",
  "photo-editor",
  "resize",
  "signature-resizer",
  "image-to-pdf",
  "pdf-to-image",
].map((id) => tools.find((t) => t.id === id)!);
export const base =
  process.env.NEXT_PUBLIC_SITE_URL || "https://mastereditor.in";

const shortcuts: Record<string, string[]> = {
  "master-editor": ["editor", "all in one editor"],
  rotate: ["pdf rotator", "turn pdf"],
  "extract-text": [
    "ocr",
    "scan to text",
    "image to text",
    "pdf to txt",
    "copy text from pdf",
    "extract pdf text",
  ],
  sign: [
    "digital signature",
    "certificate",
    "draw signature",
    "sign document",
    "pdf signer",
  ],
  "photo-editor": [
    "photo editor",
    "add text to photo",
    "sticker",
    "filters",
    "edit photo",
    "edit image",
    "image editor",
    "photo editing",
  ],
  compressor: [
    "compress",
    "compressor",
    "photo compressor",
    "compress photo",
    "shrink image",
    "reduce image size",
    "reduce photo size",
    "reduce KB",
    "image size reducer",
    "JPG compressor",
    "compress JPG",
    "compress PNG",
    "make image smaller",
  ],
  resize: ["resize", "resize image", "photo resizer", "change photo size"],
  "remove-background": [
    "bg",
    "bg remover",
    "remove bg",
    "remove background",
    "image bg remover",
    "background eraser",
    "erase background",
    "cutout",
    "transparent PNG",
    "remove photo background",
    "transparent background",
  ],
  crop: ["crop", "crop image", "rotate photo", "flip image"],
  "passport-photo": ["passport size photo", "ID photo"],
  "signature-resizer": ["signature", "signature resize", "sign resize"],
  convert: [
    "converter",
    "image converter",
    "PNG to JPG",
    "WebP to JPG",
    "JPG to WebP",
  ],
  "image-to-pdf": [
    "photo to PDF",
    "PNG to PDF",
    "picture to PDF",
    "convert JPG to PDF",
  ],
  "pdf-to-image": ["PDF to PNG", "PDF to photo", "PDF to JPEG"],
  editor: ["PDF", "PDF edit", "edit PDF text"],
  create: ["PDF maker", "new PDF"],
  merge: [
    "merge PDF",
    "split PDF",
    "join PDF",
    "combine PDF",
    "extract PDF",
    "PDF merger",
  ],
};
const normalize = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");
const studio = {
  ...tool(
    "master-editor",
    "Master Editor",
    "All-in-one image editor, photo and PDF studio",
    "SlidersHorizontal",
    "blue",
    "",
  ),
  url: "/master-editor",
};
const searchIndex = [studio, ...tools].map((t) => {
  const keys = [
    t.name,
    t.action,
    ...(shortcuts[t.id] ?? []),
    ...(t.kb
      ? [
          t.kb + " KB",
          "compress photo to " + t.kb + " KB",
          "compress image to " + t.kb + " KB",
        ]
      : []),
  ];
  return {
    t,
    keys: keys.map(normalize),
    text: normalize([...keys, t.category, t.desc].join(" ")),
  };
});
export function match(query: string) {
  const q = normalize(query);
  if (!q) return searchIndex.map(({ t }) => t);
  const words = query.trim().split(/\s+/).map(normalize);
  return searchIndex
    .filter(({ text }) => words.every((word) => text.includes(word)))
    .sort((a, b) => Number(b.keys.includes(q)) - Number(a.keys.includes(q)))
    .map(({ t }) => t);
}
