import { test, expect, Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
async function download(page: Page, name: string) {
  await page.getByText(name, { exact: true }).click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Save file" }).click(),
  ]);
  return readFile(await file.path());
}
test("create, edit, reopen, export and merge PDF", async ({ page }) => {
  await page.goto("/pdf/create");
  await page.getByText("+ Blank page").click();
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Text content").fill("Hello London");
  const original = await download(page, "Download PDF");
  async function open(buffer: Buffer) {
    await page.getByLabel("Open documents").setInputFiles({
      name: "source.pdf",
      mimeType: "application/pdf",
      buffer,
    });
  }
  await page.getByText("Close document").click();
  await open(original);
  await page
    .getByLabel("Edit existing text")
    .selectOption("0", { timeout: 8000 });
  await expect(page.getByLabel("Text content")).toHaveValue("Hello London");
  await page.getByLabel("Text content").fill("Hello Mumbai");
  const edited = await download(page, "Download PDF");
  await page.getByText("Close document").click();
  await open(edited);
  await expect(page.getByLabel("Edit existing text")).toContainText(
    "Hello Mumbai",
  );
  await expect(page.getByLabel("Edit existing text")).not.toContainText(
    "Hello London",
  );
  await open(original);
  await expect(page.getByText("Page 2 / 2")).toBeVisible();
  expect(
    (
      await PDFDocument.load(await download(page, "Download PDF"))
    ).getPageCount(),
  ).toBe(2);
  expect(
    (
      await PDFDocument.load(await download(page, "Extract this page"))
    ).getPageCount(),
  ).toBe(1);
  expect(
    Object.keys(unzipSync(await download(page, "All as ZIP"))),
  ).toHaveLength(2);
  expect((await download(page, "Save image")).toString("ascii", 1, 4)).toBe(
    "PNG",
  );
});
test("image to PDF", async ({ page }) => {
  await page.goto("/pdf/image-to-pdf");
  await page
    .getByLabel("Open documents")
    .setInputFiles("tests/fixtures/lake.png");
  expect(
    (
      await PDFDocument.load(await download(page, "Download PDF"))
    ).getPageCount(),
  ).toBe(1);
});
test("image studio and local masks", async ({ page }) => {
  await page.goto("/master-editor");
  await page.getByLabel("Open image").setInputFiles("tests/fixtures/lake.png");
  await expect(page.getByText("Download image", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Remove BG" }).click();
  await page.getByLabel("Remove background").selectOption("Color");
  await expect(page.locator(".export")).toContainText("PNG");
  await page.getByLabel("Remove background").selectOption("Portrait");
  await page.waitForTimeout(400);
  await expect(page.getByText("Download image", { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await page.getByRole("button", { name: "Watermark" }).click();
  await page.getByPlaceholder("Your credit").fill("Local test");
  await page.getByRole("button", { name: "Create PDF" }).click();
  await page.getByText("+ Blank page").click();
  await page.getByRole("button", { name: "Watermark" }).click();
  await expect(page.getByPlaceholder("Your credit")).toHaveValue("Local test");
});
test("batch export and sending result to PDF", async ({ page }) => {
  await page.goto("/image/adjust");
  await page
    .getByLabel("Open image")
    .setInputFiles(["tests/fixtures/lake.png", "tests/fixtures/lake.png"]);
  await page.getByLabel("Output format").selectOption("jpeg");
  await page.getByLabel("Saturation").fill("0");
  expect(
    Object.keys(unzipSync(await download(page, "Download all 2 as ZIP"))),
  ).toHaveLength(2);
  await page.getByText("Add result to PDF →").click();
  await page.getByText("Insert edited image").click();
  await expect(page.getByText("Page 1 / 1")).toBeVisible();
});
test("portrait mask keeps face and clears background", async ({ page }) => {
  await page.goto("/bgremover");
  await page
    .getByLabel("Open image")
    .setInputFiles("tests/fixtures/portrait.png");
  await expect(page.locator(".filebar strong").first()).toHaveText(
    "portrait.png",
  );
  await page.getByLabel("Remove background").selectOption("Portrait");
  await expect(page.getByText("Download image", { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await page.getByLabel("Remove faint edges").fill("25");
  await expect(page.getByText("Download image", { exact: true })).toBeVisible({
    timeout: 15000,
  });
  const alpha = await page
    .getByAltText("Edited", { exact: true })
    .evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      const c = document.createElement("canvas");
      c.width = 100;
      c.height = 100;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 100, 100);
      return [
        ctx.getImageData(2, 2, 1, 1).data[3],
        ctx.getImageData(50, 50, 1, 1).data[3],
      ];
    });
  expect(alpha[0]).toBeLessThan(30);
  expect(alpha[1]).toBeGreaterThan(225);
  await page.locator(".compare").screenshot({ path: "test-results/mask.png" });
});

test("mobile export can be dismissed and reopened without visiting a promotion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/image/adjust");
  await page.getByLabel("Open image").setInputFiles("tests/fixtures/lake.png");
  const downloads: string[] = [];
  page.on("download", (d) => downloads.push(d.suggestedFilename()));
  const open = page.getByText("Download image", { exact: true });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Your file is ready" });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: "Save file" }),
  ).toBeInViewport();
  await expect(dialog.locator(".adsbygoogle")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(downloads).toHaveLength(0);
  await open.click();
  const pending = page.waitForEvent("download");
  await dialog.getByRole("link", { name: "Save file" }).click();
  expect((await pending).suggestedFilename()).toBe("mastereditor.png");
  await expect(dialog).toBeHidden();
});
test("rotate one page, extract source text and sign", async ({ page }) => {
  const doc = await PDFDocument.create();
  for (const text of ["First", "Second"])
    doc.addPage().drawText(text, { x: 50, y: 400 });
  await page.goto("/pdf/rotate");
  await page
    .getByLabel("Open documents")
    .setInputFiles({
      name: "two.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    });
  await page.getByText("↷ Right").click();
  const result = await PDFDocument.load(await download(page, "Download PDF"));
  expect(result.getPages().map((p) => p.getRotation().angle)).toEqual([90, 0]);
  await page.getByRole("button", { name: "PDF to text", exact: true }).click();
  await page.getByText("Read all pages").click();
  expect((await download(page, "Download TXT")).toString()).toBe(
    "First\n\nSecond",
  );
  await page.getByRole("button", { name: "Sign PDF", exact: true }).click();
  const pad = page.getByLabel("Signature pad");
  await pad.scrollIntoViewIfNeeded();
  const rect = (await pad.boundingBox())!;
  await page.mouse.move(rect.x + 12, rect.y + 16);
  await page.mouse.down();
  await page.mouse.move(rect.x + 85, rect.y + 40, { steps: 6 });
  await page.mouse.up();
  await page.getByText("Insert signature").click();
  await expect(
    page.getByText("Click on the page to position the selected item."),
  ).toBeVisible();
  const signed = await PDFDocument.load(await download(page, "Download PDF"));
  expect(signed.getPage(0).getRotation().angle).toBe(90);
  expect(signed.getPage(0).node.Resources()?.toString()).toContain("XObject");
});
test("mobile layered photo export", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/image/photo-editor");
  await page.getByLabel("Open image").setInputFiles("tests/fixtures/lake.png");
  await page.getByText("Mono", { exact: true }).click();
  await page.getByText("+ Add text").click();
  await page.getByLabel("Photo caption").fill("Summer");
  await page.getByLabel("Position selected layer").click();
  await page.getByLabel("Add sticker ★").click();
  await page.getByLabel(/Frame ·/).press("ArrowRight");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  const bytes = await download(page, "Download image");
  const rgb = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = "data:image/png;base64," + data;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d")!;
    c.drawImage(img, 0, 0);
    return [...c.getImageData(0, 0, 1, 1).data];
  }, bytes.toString("base64"));
  expect(rgb).toEqual([255, 255, 255, 255]);
});
