import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";

function visible(root: Element, selector: string) {
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).find(
    (target) => target.getClientRects().length > 0,
  );
}
type Step = [selector: string, title: string, help: string];
function steps(mode: string, pdf: boolean): Step[] {
  const upload: Step = [
    ".upload",
    "Open your file",
    pdf
      ? "Drop a PDF or images here, or browse your device. Opening more files adds pages to the same document."
      : "Choose a JPG, PNG or WebP. Drop multiple photos here to edit a batch.",
  ];
  if (!pdf)
    return [
      upload,
      [
        ".cloud summary",
        "Import from cloud",
        "Paste a direct HTTPS file link to load a photo from a compatible host.",
      ],
      [
        ".rail button[aria-pressed=true]",
        "Switch image tools",
        "Keep your photo open as you switch between tools. After opening a photo, restart this tour for the editing controls.",
      ],
      [
        ".brushbar",
        "Refine the cutout",
        "Use Auto remove for portraits. Erase unwanted areas or restore missing details.",
      ],
      [
        ".backdropPicker",
        "Add a new scene",
        "Select a background photo, then zoom or move it behind the cutout.",
      ],
      [
        ".compare",
        "Compare your edit",
        "Move the divider to compare the original with the edited photo.",
      ],
      [
        ".settings .filebar",
        "Adjust settings",
        "Use the controls below to fine-tune your result. Reset returns to the original settings.",
      ],
      [
        ".export",
        "Download the result",
        "Save the finished photo, or send it to the PDF workspace.",
      ],
    ];
  const blank: Step = [
    "[data-tour=blank]",
    "Create a page",
    "Choose a paper size on the left, then add a blank page. You can also append one to an open document.",
  ];
  const save: Step = [
    "[data-tour=save]",
    "Save your PDF",
    "Download a copy with all pages and edits. Keep your original because edited pages may be flattened.",
  ];
  const preview: Step = [
    ".paper",
    "Position your edits",
    "Click a detected line to change its text, or select an added item and click the page to move it. Scans need a new text layer.",
  ];
  const pages: Step = [
    ".viewer .filebar",
    "Navigate pages",
    "Use the arrows to choose a page and the zoom menu to inspect details.",
  ];
  const special: Record<string, Step[]> = {
    sign: [
      [
        "[data-tour=sign]",
        "Draw a signature",
        "Draw on the pad with a mouse or finger. Insert the signature, then click the page to position it.",
      ],
      [
        ".certificateLink a",
        "Sign with a certificate",
        "For a digital signature, export your final PDF first. Open this separate signing page with your P12 or PFX file.",
      ],
      save,
    ],
    rotate: [
      [
        "[data-tour=rotate]",
        "Rotate the page",
        "Turn the selected page left, right or upside down. Enable All pages to rotate the entire document.",
      ],
      save,
    ],
    "extract-text": [
      [
        "[data-tour=extract]",
        "Read PDF text",
        "Read the current page or all pages. The extracted text appears below the controls.",
      ],
      [
        ".settings .decorate select",
        "Choose an OCR language",
        "For scans, choose English, Hindi or both. Run OCR, correct the text, then copy it or download a TXT file.",
      ],
    ],
    "pdf-to-image": [
      [
        "[data-tour=resolution]",
        "Choose image quality",
        "Select PNG or JPG and the resolution. Higher resolutions produce larger images.",
      ],
      [
        "[data-tour=render]",
        "Save one page",
        "Export the page shown in the preview as an image.",
      ],
      [
        "[data-tour=pack]",
        "Export every page",
        "Download all pages as separate images in one ZIP file.",
      ],
    ],
    merge: [
      [
        ".viewer .presets",
        "Arrange your pages",
        "Move, duplicate or delete the current page. Repeat until your pages are in the right order.",
      ],
      save,
      [
        "[data-tour=save] + button",
        "Split a page",
        "Save only the selected page as a separate PDF.",
      ],
    ],
    "image-to-pdf": [
      [
        ".viewer .presets",
        "Order your photos",
        "Each image gets its own page. Move the selected page up or down to change the order.",
      ],
      save,
    ],
  };
  if (special[mode]) return [upload, pages, ...special[mode]];
  return [
    mode === "create" ? blank : upload,
    mode === "create" ? upload : blank,
    pages,
    preview,
    [
      "[data-tour=existing]",
      "Edit existing text",
      "Pick a detected line from this list and type the replacement. Check the font and background color.",
    ],
    [
      "[data-tour=text]",
      "Add text",
      "Insert a text layer, type in Text content and adjust the font, size and color. Click the page to place it.",
    ],
    [
      ".attach",
      "Insert an image",
      "Choose a photo or logo, set its width and click the page to place it.",
    ],
    [
      "[data-tour=sign]",
      "Add a signature",
      "Open this panel to draw a signature, then insert and position it.",
    ],
    save,
  ];
}
export default function Tour({
  mode,
  pdf,
  close,
}: {
  mode: string;
  pdf: boolean;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    card = useRef<HTMLDivElement>(null),
    ring = useRef<HTMLDivElement>(null);
  const [list, setList] = useState<Step[]>([]),
    [index, go] = useState(0);
  const step = list[index];
  useLayoutEffect(() => {
    const d = dialog.current!,
      root = d.closest(".studio")!;
    const start = window.scrollY,
      rail = root.querySelector(".rail")!,
      left = rail.scrollLeft;
    d.showModal();
    const update = () => {
      if (pdf && !root.querySelector(".pdfdesk")) return;
      const items = steps(mode, pdf).filter(([selector]) =>
        visible(root, selector),
      );
      if (items.length) {
        observer.disconnect();
        if (visible(root, "[data-sample=true]"))
          items[0][2] =
            "This temporary page disappears when the tour ends. " + items[0][2];
        setList(items);
      }
    };
    const observer = new MutationObserver(update);
    observer.observe(root, { childList: true, subtree: true });
    const frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      d.close();
      rail.scrollLeft = left;
      window.scrollTo({ top: start, behavior: "instant" });
    };
  }, [mode, pdf]);
  useLayoutEffect(() => {
    if (!step) return;
    const root = dialog.current!.closest(".studio")!,
      target = visible(root, step[0]);
    if (!target) return;
    const box = card.current!,
      spot = ring.current!;
    function place() {
      const r = target!.getBoundingClientRect(),
        w = innerWidth,
        h = innerHeight;
      const left = Math.max(
        8,
        Math.min(
          w - box.offsetWidth - 8,
          r.left + (r.width - box.offsetWidth) / 2,
        ),
      );
      const below =
        r.bottom + 16 + box.offsetHeight < h - 8 || r.top < h - r.bottom;
      const y = below ? r.bottom + 16 : r.top - 16 - box.offsetHeight;
      Object.assign(box.style, {
        left: left + "px",
        top: Math.max(8, Math.min(h - box.offsetHeight - 8, y)) + "px",
      });
      Object.assign(spot.style, {
        left: r.left - 4 + "px",
        top: r.top - 4 + "px",
        width: r.width + 8 + "px",
        height: r.height + 8 + "px",
      });
    }
    function align() {
      target!.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: "instant",
      });
      const r = target!.getBoundingClientRect();
      if (
        r.bottom + card.current!.offsetHeight + 26 > innerHeight &&
        r.top < card.current!.offsetHeight + 26
      )
        window.scrollBy({ top: r.top - 18, behavior: "instant" });
      place();
    }
    align();
    const obs = new ResizeObserver(align);
    obs.observe(target);
    obs.observe(box);
    window.addEventListener("resize", align);
    window.addEventListener("scroll", place, true);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", align);
      window.removeEventListener("scroll", place, true);
    };
  }, [step]);
  return (
    <dialog
      className="walkthrough"
      ref={dialog}
      aria-label="Editor tour"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div ref={ring} className="tourRing" hidden={!step} />
      <div ref={card} className="tourCard">
        <div aria-live="polite" aria-atomic="true">
          {step ? (
            <>
              <small>
                STEP {index + 1} OF {list.length}
              </small>
              <strong>{step[1]}</strong>
              <p>{step[2]}</p>
            </>
          ) : (
            <p>Opening the editor…</p>
          )}
        </div>
        <div className="tourActions">
          <button onClick={close}>Skip</button>
          <button
            disabled={!step}
            onClick={() =>
              index + 1 === list.length ? close() : go(index + 1)
            }
          >
            Done{" "}
            {index + 1 === list.length ? (
              <Check size={16} />
            ) : (
              <ArrowRight size={16} />
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}
