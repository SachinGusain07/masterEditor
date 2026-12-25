import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
test("cloud import and OCR on a printed image", async ({ page }) => {
  await page.goto("/pdf/extract-text");
  const data = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 300;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 900, 300);
    ctx.fillStyle = "black";
    ctx.font = "bold 86px Arial";
    ctx.fillText("MASTER EDITOR", 55, 175);
    return canvas.toDataURL().split(",")[1];
  });
  await page.route("https://files.example.org/scan.png", (route) =>
    route.fulfill({
      body: Buffer.from(data, "base64"),
      contentType: "image/png",
      headers: { "access-control-allow-origin": "*" },
    }),
  );
  await page.getByText("Import from cloud").click();
  const link = page.getByLabel("Cloud file link");
  await link.fill("http://files.example.org/scan.png");
  await page.getByText("Import file", { exact: true }).click();
  await expect(page.locator(".cloud [role=alert]")).toContainText("HTTPS");
  await link.fill("https://files.example.org/scan.png");
  await page.getByText("Import file", { exact: true }).click();
  await page.getByLabel("Printed language").selectOption("eng+hin");
  await page.getByText("OCR page", { exact: true }).click();
  await expect(page.getByLabel("Extracted text")).toHaveValue(
    /MASTER EDITOR/i,
    { timeout: 20000 },
  );
  await page.getByLabel("Extracted text").fill("Corrected");
});
test("certificate PDF verifies with OpenSSL", async ({ page }, info) => {
  const gitSSL = "C:/Program Files/Git/usr/bin/openssl.exe";
  const ssl = existsSync(gitSSL) ? gitSSL : "openssl";
  const run = (...args: string[]) =>
    execFileSync(ssl, args, { cwd: info.outputDir, stdio: "pipe" });
  const cert = info.outputPath("test.p12");
  writeFileSync(
    info.outputPath("config.cnf"),
    "[req]\ndistinguished_name=dn\n[dn]\n",
  );
  run(
    "req",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-x509",
    "-config",
    "config.cnf",
    "-keyout",
    "test.key",
    "-out",
    "test.pem",
    "-days",
    "1",
    "-subj",
    "/CN=Test",
  );
  run(
    "pkcs12",
    "-export",
    "-inkey",
    "test.key",
    "-in",
    "test.pem",
    "-out",
    "test.p12",
    "-passout",
    "pass:test",
  );
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText("Test");
  await page.goto("/certificate.html");
  await page.locator("#doc").setInputFiles({
    name: "test.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  for (const password of ["wrong", "test"]) {
    await page.locator("#cert").setInputFiles(cert);
    await page.locator("#pass").fill(password);
    await page.locator("button").click();
    if (password === "wrong") {
      await expect(page.locator("output")).toContainText("failed");
      await expect(page.locator("[download]")).toBeHidden();
    }
  }
  await expect(page.locator("output")).toContainText("Signed.");
  const pending = page.waitForEvent("download");
  await page.locator("[download]").click();
  const file = readFileSync(await (await pending).path());
  const match = /\/ByteRange\s*\[\s*0\s+(\d+)\s+(\d+)\s+(\d+)/.exec(
    file.toString("latin1"),
  )!;
  const [, end, start, length] = match.map(Number);
  expect(start + length).toBe(file.length);
  writeFileSync(
    info.outputPath("content.bin"),
    Buffer.concat([file.subarray(0, end), file.subarray(start)]),
  );
  writeFileSync(
    info.outputPath("sig.der"),
    Buffer.from(file.subarray(end + 1, start - 1).toString(), "hex"),
  );
  run(
    "cms",
    "-verify",
    "-binary",
    "-inform",
    "DER",
    "-in",
    "sig.der",
    "-content",
    "content.bin",
    "-noverify",
    "-out",
    "verified.bin",
  );
});
test("a delayed cloud import preserves pages created while waiting", async ({
  page,
}) => {
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const body = Buffer.from(await pdf.save());
  await page.goto("/pdf/create");
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("https://files.example.org/test.pdf", async (route) => {
    await delay;
    await route.fulfill({
      body,
      contentType: "application/pdf",
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.getByText("Import from cloud").click();
  await page
    .getByLabel("Cloud file link")
    .fill("https://files.example.org/test.pdf");
  await page.getByText("Import file", { exact: true }).click();
  await page.getByText("+ Blank page").click();
  await expect(page.getByText("Page 1 / 1")).toBeVisible();
  release();
  await expect(page.getByText("Page 2 / 2")).toBeVisible();
});
