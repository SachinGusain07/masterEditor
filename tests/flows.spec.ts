import { test, expect } from "@playwright/test";
import { tools } from "../app/registry";
import { readFile } from "node:fs/promises";
test("mobile, theme, keyboard search and related tools", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 });
  await page.goto("/");
  await expect(page.locator(".card")).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.keyboard.press("Control+k");
  await page.locator("dialog input").fill("signature");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/signature-resizer/);
  await page.locator(".card").first().click();
  await expect(page).toHaveURL(/image/);
});
for (const tool of tools.filter((t) => !t.studio))
  test(tool.name, async ({ page }) => {
    await page.goto(tool.url);
    const input = page.locator("input[type=file]");
    const jpeg = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 800;
      c.height = 600;
      const ctx = c.getContext("2d")!,
        d = ctx.createImageData(800, 600);
      for (let i = 0; i < d.data.length; i++)
        d.data[i] = i % 4 === 3 ? 255 : ((i * i) >> 7) % 256;
      ctx.putImageData(d, 0, 0);
      return c.toDataURL("image/jpeg", 0.94).split(",")[1];
    });
    await input.setInputFiles({
      name: "test.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from(jpeg, "base64"),
    });
    if (tool.category === "exam" || tool.id === "resize")
      await page.getByLabel("Width (px)").fill("320");
    await page.locator("fieldset button").click();
    await expect(page.locator(".editor [role=alert]")).toHaveCount(0);
    const pending = page.waitForEvent("download");
    await page.getByText("Download image").click();
    await page.getByRole("link", { name: "Save file" }).click();
    const data = await readFile(await (await pending).path());
    if (tool.kb) expect(data.length).toBeLessThanOrEqual(tool.kb * 1000);
    const [w, h] = await page.evaluate(async (str) => {
      const img = await createImageBitmap(
        await (await fetch("data:image/jpeg;base64," + str)).blob(),
      );
      return [img.width, img.height];
    }, data.toString("base64"));
    expect(w).toBeGreaterThan(0);
    if (tool.category === "exam" || tool.id === "resize")
      expect([w, h]).toEqual([320, tool.id === "resize" ? 240 : 600]);
    if (tool.id === "jpg-to-png")
      expect(data.toString("ascii", 1, 4)).toBe("PNG");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(input).toBeAttached();
  });
test("invalid image and unattainable limits", async ({ page }) => {
  await page.goto("/exam/signature-resizer");
  const input = page.locator("input[type=file]");
  await input.setInputFiles({
    name: "test.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("bad"),
  });
  await expect(page.locator(".editor [role=alert]")).toBeVisible();
  await input.setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer: await page.screenshot(),
  });
  await page.getByLabel("Minimum").fill("10000");
  await page.locator("fieldset button").click();
  await expect(page.locator(".editor [role=alert]")).toContainText("No output");
});
test("desktop directory", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "test-results/home.png" });
});
test("published routes, sitemap, robots and metadata", async ({ request }) => {
  const home = await (await request.get("/")).text();
  for (const tool of tools) expect(home).toContain(">" + tool.action + "<");
  const map = await (await request.get("/sitemap.xml")).text();
  expect((await request.get("/robots.txt")).ok()).toBeTruthy();
  const titles = new Set<string>(),
    descriptions = new Set<string>();
  for (const t of tools) {
    expect(map).toContain(t.url);
    const html = await (await request.get(t.url)).text();
    expect(html).toContain(
      'rel="canonical" href="https://mastereditor.in' + t.url + '"',
    );
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
    const desc =
      html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? "";
    expect(title).toContain("Master Editor");
    expect(desc.length).toBeGreaterThan(45);
    titles.add(title);
    descriptions.add(desc);
    expect(html).toContain('class="howto"');
    if (t.kb) expect(title).toContain("Compress Image to " + t.kb + " KB");
    if (t.id === "remove-background")
      expect(desc).toContain("image BG remover");
    expect(html).toContain("<h1>" + t.name.replaceAll("&", "&amp;") + "</h1>");
  }
  expect(titles.size).toBe(tools.length);
  expect(descriptions.size).toBe(tools.length);
  expect((await request.get("/pdf/unknown")).status()).toBe(404);
});
