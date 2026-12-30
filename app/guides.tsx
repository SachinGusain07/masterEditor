import { tools, type Tool } from "./registry";

type Guide = [
  heading: string,
  example: string,
  question: string,
  answer: string,
  next: string,
];
const guides: Record<string, Guide> = {
  compressor: [
    "How to compress an image without making it blurry",
    "Start with the original photo. For a 2 MB JPG that needs to fit a 200 KB upload limit, enter 200 under Maximum and choose KB. Compare fine details such as eyes or small lettering before saving. If the result looks soft, crop unused space from the original and try again.",
    "Which image compressor settings should I use for JPG, PNG or WebP?",
    "JPEG works well for photographs. WebP is worth trying if the destination accepts it. PNG keeps transparent pixels, but a tight size limit can force the compressor to reduce the pixel dimensions. Check both dimensions and file size before submitting a form.",
    "crop",
  ],
  "compress-to-10kb": [
    "Fit a scanned signature into 10 KB",
    "Remove blank paper around the signature before compressing. A tight crop gives more of the available bytes to the ink. Check the first and last strokes at full size, especially if the pen is faint.",
    "What if the form requires both 10 KB and specific dimensions?",
    "Use the signature resizer to set the required width, height and maximum file size together. This compressor can shrink the dimensions to fit the limit.",
    "signature-resizer",
  ],
  "compress-to-20kb": [
    "Reduce a photo to 20 KB for an online application",
    "Check whether the form specifies a file type, a minimum size or a pixel range. If it accepts JPG up to 20 KB, crop the portrait first, select JPEG and leave the maximum at 20 KB. Inspect facial details in the preview.",
    "Why does my portal reject a photo that shows 20 KB?",
    "Some displays round the file size. A 20 KiB file can contain 20,480 bytes, which exceeds a 20,000-byte limit. Choose KB and check the form’s dimensions and format too.",
    "passport-photo",
  ],
  "compress-to-50kb": [
    "Compress a profile photo to 50 KB",
    "For a square avatar, crop the original to 1:1 before compressing. Keep a small margin around your face if the website displays photos in a circle. Check the final dimensions against the website’s minimum.",
    "Can I keep the same width and height at 50 KB?",
    "Sometimes. A simple portrait may fit after lowering JPEG quality. A detailed group photo may need fewer pixels. Review the output dimensions before replacing your profile picture.",
    "crop",
  ],
  "compress-to-100kb": [
    "Make a document photo small enough for a 100 KB limit",
    "Straighten a sideways scan and crop out the desk before reducing the file size. Inspect small digits, punctuation and any stamp at full size. Keep the original if the compressed copy is hard to read.",
    "How can I make faint text clearer before compression?",
    "Try a modest increase in contrast on the original scan. Check that pale pencil marks are still visible, then compress the corrected copy once.",
    "adjust",
  ],
  "compress-to-200kb": [
    "Prepare a 200 KB photo for a website",
    "Check how wide the image appears on the page. A 4,000-pixel photo displayed in an 800-pixel card can often be resized first. Try WebP if supported and compare it with JPEG, especially around hair, leaves and lettering.",
    "Should I compress a photo that is already under 200 KB?",
    "If it meets the format and dimension requirements, keep the existing file. Repeated JPEG encoding can soften edges without providing a useful reduction.",
    "resize",
  ],
  resize: [
    "Resize an image by pixels while keeping its proportions",
    "With the ratio locked, changing a 1,600 × 1,200 photo to 800 pixels wide gives a 600-pixel height. To make a square thumbnail instead, unlock the ratio, enter equal dimensions and move the crop until the subject is centered.",
    "Does resizing a photo also change its size in KB?",
    "Usually, but pixel dimensions alone cannot predict file size. A detailed photo and a plain logo can have the same dimensions and different byte counts. Use the image compressor for a maximum KB limit.",
    "compressor",
  ],
  "signature-resizer": [
    "Resize a signature for an exam or job application",
    "Start with a clear scan. Crop away unused margins while keeping every pen stroke. Copy the pixel dimensions and file limits from the current application, then check whether the signature looks clipped in the preview.",
    "How do I resize a signature to 10 KB or 20 KB?",
    "Enter the limit under Maximum and choose KB. If the application also requires a minimum, enter it separately. If the export cannot fit the range, try a cleaner scan or another permitted format.",
    "crop",
  ],
  "passport-photo": [
    "Make a passport-size photo from a portrait",
    "Use a front-facing photo with enough room above your head. Enter the pixel dimensions requested by the application and adjust the crop position. Check the face, chin and shoulders before downloading.",
    "Can I use a white background for my ID photo?",
    "Check the issuing authority’s rules first. If editing is allowed, a transparent portrait can be placed on a solid color. A white fill alone will not remove a room or landscape behind you.",
    "remove-background",
  ],
  "jpg-to-png": [
    "When to convert JPG to PNG",
    "PNG is useful when a design tool requires it or you plan to add text and save more edits. Converting a JPEG screenshot to PNG preserves its current pixels, including any existing compression marks.",
    "Why is my PNG larger than the original JPG?",
    "PNG stores pixel data losslessly. Photographs contain many shades, so they can take more space in PNG. If the destination accepts WebP, compare that format before uploading.",
    "convert",
  ],
  crop: [
    "Choose a photo aspect ratio for your layout",
    "Use 1:1 for a square thumbnail, 4:5 for a vertical portrait or 16:9 for a wide banner. Rotate a sideways picture first, then move the crop horizontally or vertically to keep important details inside the frame.",
    "How do I crop a photo to a specific pixel size?",
    "Choose the shape first. For a 1,200 × 675 banner, crop to 16:9 and then use Resize to set the width to 1,200 pixels.",
    "resize",
  ],
  adjust: [
    "Brighten a dark photo without losing highlights",
    "Raise brightness gradually while watching the lightest parts of the photo. If pale areas start blending together, lower brightness and try a smaller contrast adjustment. Compare the edited image with the original before saving.",
    "How can I make a photo black and white?",
    "Set saturation to zero. Adjust contrast to separate nearby shades of gray, especially around faces or handwritten notes.",
    "convert",
  ],
  watermark: [
    "Add a readable text watermark to a photo",
    "Enter a short name or credit. Choose a color that stands out against the image and adjust the vertical position. Check the result at the size viewers will see, especially if you plan to post a small preview.",
    "Should I crop my photo before adding a watermark?",
    "Yes. Set the final crop first so the credit stays visible. Keep an unmarked original in case a client needs another size or placement.",
    "crop",
  ],
  convert: [
    "Choose between JPG, PNG and WebP",
    "For a portrait, try JPG when the destination accepts only common photo formats. For a transparent logo, use PNG or WebP. Compare the resulting file size and edges before choosing a format for a website.",
    "Will converting PNG to JPG keep the transparent background?",
    "JPEG cannot store transparency. Fill the background with the color you want before exporting, or keep the image as PNG.",
    "remove-background",
  ],
  editor: [
    "How to edit existing text in a PDF",
    "Open a PDF and select a detected line. For a correction such as a misspelled name, replace the text and adjust its size and position. Zoom in to check that the cover does not obscure nearby letters. Reopen the downloaded file to review it.",
    "Will all text stay selectable after I edit a PDF?",
    "New text stays selectable. The editor turns the original content of an edited page into an image. Keep a copy of the source document. This tool does not provide secure redaction.",
    "create",
  ],
  create: [
    "Create a PDF from a blank page",
    "Choose A4, Letter or Landscape and add a blank page. Add a heading, then use separate text items for paragraphs so you can position them independently. Add another page if the text would run past the bottom edge.",
    "Can I create a PDF from several photos instead?",
    "Yes. Select your photos together to place each one on its own page. Check the order before downloading the combined PDF.",
    "image-to-pdf",
  ],
  "image-to-pdf": [
    "Combine multiple JPG or PNG files into one PDF",
    "Choose a page size before selecting your images. For a two-sided document, put the front image first and the reverse second. Use Move up or Move down to correct the order and check each page at a readable zoom.",
    "How can I make an image-based PDF smaller?",
    "Crop unnecessary borders and reduce oversized source images before assembling the document. Check small text in the finished PDF because a smaller input does not guarantee a specific PDF size.",
    "resize",
  ],
  "pdf-to-image": [
    "Convert PDF pages to JPG or PNG",
    "Choose PNG for a page with diagrams or small type. JPEG suits a page dominated by photos. Save one image for a single page or choose All as ZIP to download every page together.",
    "Which resolution should I choose?",
    "Try 72 dpi for a small preview and 144 dpi for clearer text. Doubling the resolution creates four times as many pixels, so reduce the resolution if a large page fails to render.",
    "image-to-pdf",
  ],
  "photo-editor": [
    "How to add text to a photo",
    "For an event poster, choose a photo with an uncluttered area, crop it first and add a short headline. Use a contrasting text color or a shadow for legibility. Add a sticker on a separate layer, then check the final size on your phone.",
    "Can I edit the caption after downloading?",
    "The saved file contains a single image. Keep this tab open to change layers before exporting another version. Use the watermark tool to place a consistent credit on several images.",
    "watermark",
  ],
  rotate: [
    "Correct a sideways PDF scan",
    "If only the second page is sideways, go to page two and rotate it by a quarter turn. Use the whole-document option only if every page needs the same correction.",
    "Does rotation turn text into an image?",
    "Rotation alone changes page orientation. Text stays selectable on unedited PDF pages. Adding text or pictures to a page changes how that page is exported.",
    "extract-text",
  ],
  "extract-text": [
    "How to copy text from PDF pages",
    "Choose a page and extract its text to check the results. For longer documents, extract all pages and save a UTF-8 text file. Tables and columns may need rearranging.",
    "Why is there no text in my scan?",
    "Use OCR page for a scan or image. Choose English, Hindi or both, then correct the recognized text before downloading. Embedded text extraction reads the source PDF. OCR reads the visible page.",
    "editor",
  ],
  sign: [
    "Add a handwritten signature to a PDF",
    "Choose the page with the signature field. Draw your name in the signature pad and insert it. Click the page to move the signature to the right place and adjust its width before saving.",
    "Is this a certificate-based digital signature?",
    "A drawn signature is a visual mark. For a digital signature, download your edited PDF and use the certificate link to sign the final file with your P12 or PFX. Verify the result in a PDF reader.",
    "editor",
  ],
  merge: [
    "Merge PDF files in order or split out a page",
    "Open the first document and append the others. Check the page where each document joins the next. Move misplaced pages or delete duplicates before downloading the combined file.",
    "How do I save just one page as a PDF?",
    "Navigate to the page and choose Extract this page. For a range, work on a copy, remove the pages outside the range and download the remaining document.",
    "pdf-to-image",
  ],
};
export function ToolGuide({ tool }: { tool: Tool }) {
  const [heading, example, question, answer, next] = guides[tool.id];
  const related = tools.find((t) => t.id === next)!;
  return (
    <section className="howto">
      <h2>{heading}</h2>
      <p>{example}</p>
      <h3>{question}</h3>
      <p>{answer}</p>
      <a href={related.url}>{related.name} →</a>
      {tool.id === "compressor" && (
        <div className="limits">
          {tools
            .filter((t) => t.kb)
            .map((t) => (
              <a key={t.id} href={t.url}>
                Compress image to {t.kb} KB
              </a>
            ))}
        </div>
      )}
    </section>
  );
}

export function IntentGuide({ toolId }: { toolId: string }) {
  if (toolId === "editor")
    return (
      <section className="howto">
        <h2>Choose the right PDF editing method</h2>
        <p>
          For a PDF with selectable text, choose the line you need to correct,
          enter the replacement, then inspect its alignment and cover color at
          higher zoom. This editor keeps the new wording selectable. The rest
          of an edited page is rendered as a background image, so keep the
          source PDF and review the export before sharing it.
        </p>
        <p>
          A scanned page is an image, so its words cannot be selected for direct
          replacement. Use the <a href="/pdf/extract-text">PDF text extractor</a>
          to recognize or copy text, or add a new text item over the scan. OCR
          results need proofreading, especially names, numbers and columns.
          This editor is not a secure redaction tool, and editing may invalidate
          digital signatures.
        </p>
        <h3>Continue with another PDF task</h3>
        <p>
          Put photos or scans into a document with{" "}
          <a href="/pdf/image-to-pdf">Image to PDF</a>, arrange pages with{" "}
          <a href="/pdf/merge">Merge &amp; Split PDF</a>, or save pages as
          pictures with <a href="/pdf/pdf-to-image">PDF to Image</a>.
        </p>
      </section>
    );

  if (toolId === "photo-editor")
    return (
      <section className="howto">
        <h2>A simple photo editing workflow</h2>
        <p>
          Start with the crop and composition, then adjust color and add a
          short caption or sticker. Place text where it stays readable against
          the photo. Preview the result at the size people will see before
          exporting; small text and fine edges can look different after a
          social platform resizes an image.
        </p>
        <p>
          For a cutout, use the <a href="/bgremover">background remover</a>
          first, then open the transparent PNG in the photo editor. Use the{" "}
          <a href="/image/crop">image cropper</a> to set a composition, the{" "}
          <a href="/image/watermark">watermark tool</a> for a credit, and the{" "}
          <a href="/image/compressor">image compressor</a> when the destination
          has a file-size limit.
        </p>
        <h3>Choose an export format</h3>
        <p>
          JPEG is widely accepted for photographs. PNG preserves transparency
          and crisp graphic edges, while WebP can reduce file size when the
          destination supports it. Keep the original if you may want to move
          the text or stickers later; an exported image is a flattened copy.
        </p>
      </section>
    );

  return null;
}
