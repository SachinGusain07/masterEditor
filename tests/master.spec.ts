import { expect, test, Page } from "@playwright/test";
import { tools } from "../app/registry";
async function alpha(page: Page, x: number, y: number) {
  return page.locator(".export a").evaluate(
    async (a: HTMLAnchorElement, [u, v]) => {
      const img = await createImageBitmap(await (await fetch(a.href)).blob());
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      img.close();
      return ctx.getImageData(
        Math.floor(canvas.width * u),
        Math.floor(canvas.height * v),
        1,
        1,
      ).data[3];
    },
    [x, y],
  );
}
test("brush changes real PNG, undo, redo and restore", async ({ page }) => {
  await page.goto("/bgremover");
  await page
    .getByLabel("Open image")
    .setInputFiles("tests/fixtures/portrait.png");
  await expect(page.locator(".export a")).toBeVisible();
  await page.getByRole("button", { name: "Erase", exact: true }).click();
  const c = page.getByLabel("Background brush canvas");
  await expect(c).toBeVisible();
  await page.waitForFunction(
    () => document.querySelector("canvas")!.width > 300,
  );
  await page.waitForTimeout(220);
  await c.click({
    position: {
      x: (await c.boundingBox())!.width / 2,
      y: (await c.boundingBox())!.height / 2,
    },
  });
  await expect.poll(() => alpha(page, 0.5, 0.5)).toBe(0);
  await page.getByLabel("Undo").click();
  await expect.poll(() => alpha(page, 0.5, 0.5)).toBe(255);
  await page.getByLabel("Redo").click();
  await expect.poll(() => alpha(page, 0.5, 0.5)).toBe(0);
  await page.getByRole("button", { name: "Restore", exact: true }).click();
  await c.click({
    position: {
      x: (await c.boundingBox())!.width / 2,
      y: (await c.boundingBox())!.height / 2,
    },
  });
  await expect.poll(() => alpha(page, 0.5, 0.5)).toBe(255);
  await page.getByRole("button", { name: "Clear brush edits" }).click();
  await page.getByRole("button", { name: "Auto remove" }).click();
  await expect
    .poll(() => alpha(page, 0.1, 0.1), { timeout: 15000 })
    .toBeLessThan(30);
  await page.getByRole("button", { name: "Restore", exact: true }).click();
  await page.waitForTimeout(250);
  const box = await c.boundingBox();
  await c.click({ position: { x: box!.width * 0.1, y: box!.height * 0.1 } });
  await expect.poll(() => alpha(page, 0.1, 0.1)).toBe(255);
});
test("directory links, legacy URL and production discovery", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator(".studio")).toHaveCount(0);
  for (const t of tools)
    await expect(page.locator('#tools a[href="' + t.url + '"]')).toHaveCount(1);
  const response = await request.get("/image/remove-background", {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(308);
  const map = await (await request.get("/sitemap.xml")).text();
  expect(map).toContain("https://mastereditor.in/bgremover");
  expect(map).toContain("https://mastereditor.in/master-editor");
  expect(map).not.toContain("/image/remove-background");
  await page.locator(".masterCall").click();
  await expect(page).toHaveURL(/master-editor/);
});
test("responsive layout across workspace, directory and tool pages", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const path of [
    "/",
    "/master-editor",
    "/bgremover",
    "/pdf/editor",
    "/image/resize",
    "/exam",
    "/image/crop",
  ]) {
    await page.goto(path);
    for (const width of [320, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => document.fonts.ready);
      if (width === 390 && ["/", "/bgremover", "/master-editor"].includes(path))
        await page.screenshot({
          path: "test-results/phone" + path.slice(1) + ".png",
        });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + " at " + width,
        )
        .toBe(width);
    }
  }
});

test("clean upload screen, clear image and site icons", async ({
  page,
  request,
}) => {
  for (const url of ["/master-editor", "/bgremover", "/image/adjust"]) {
    await page.goto(url);
    await expect(page.locator(".startImage")).toBeVisible();
    expect(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((r) => /lake\.png|portrait\.png/.test(r.name)),
      ),
    ).toBe(false);
    await page
      .getByLabel("Open image")
      .setInputFiles("tests/fixtures/lake.png");
    await page.getByRole("button", { name: "Remove image" }).click();
    await expect(page.locator(".startImage")).toBeVisible();
  }
  for (const path of [
    "/icon.svg",
    "/apple-icon.png",
    "/favicon.ico",
    "/manifest.webmanifest",
    "/master-editor-192.png",
    "/master-editor-512.png",
  ])
    expect((await request.get(path)).ok(), path).toBeTruthy();
});
test("replace a removed background with a photo and preserve the subject", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/bgremover");
  async function picture(background: boolean) {
    const data = await page.evaluate((bg) => {
      const c = document.createElement("canvas");
      c.width = bg ? 400 : 200;
      c.height = 200;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = bg ? "#0000ff" : "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = bg ? "#00ff00" : "#ff0000";
      if (bg) ctx.fillRect(200, 0, 200, 200);
      else ctx.fillRect(75, 75, 50, 50);
      return c.toDataURL().split(",")[1];
    }, background);
    return {
      name: background ? "scene.png" : "subject.png",
      mimeType: "image/png",
      buffer: Buffer.from(data, "base64"),
    };
  }
  await page.getByLabel("Open image").setInputFiles(await picture(false));
  await page
    .getByRole("combobox", { name: "Remove background" })
    .selectOption("Color");
  await expect.poll(() => alpha(page, 0.1, 0.1)).toBe(0);
  await page
    .getByLabel("Choose background photo")
    .setInputFiles(await picture(true));
  async function pixels() {
    return page.locator(".export a").evaluate(async (a: HTMLAnchorElement) => {
      const img = await createImageBitmap(await (await fetch(a.href)).blob());
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 200;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      img.close();
      return [20, 100, 180].map((x) => [
        ...ctx.getImageData(x, 100, 1, 1).data,
      ]);
    });
  }
  const red = [255, 0, 0, 255],
    blue = [0, 0, 255, 255],
    green = [0, 255, 0, 255];
  await expect.poll(pixels).toEqual([blue, red, green]);
  await page.getByLabel("Background zoom").fill("150");
  await page.getByLabel("Horizontal position").fill("100");
  await expect.poll(pixels).toEqual([green, red, green]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByRole("button", { name: "Remove photo", exact: true }).click();
  await expect.poll(() => alpha(page, 0.1, 0.1)).toBe(0);
  await page.getByLabel("Undo").click();
  await expect.poll(pixels).toEqual([green, red, green]);
  await page.getByText("White", { exact: true }).click();
  await expect
    .poll(pixels)
    .toEqual([[255, 255, 255, 255], red, [255, 255, 255, 255]]);
});
