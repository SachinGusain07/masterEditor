import { test, expect } from "@playwright/test";

const client = "ca-pub-5861439148430042";
const script =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
  client;
const enabled =
  process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true" &&
  process.env.VERCEL_ENV !== "preview" &&
  process.env.NOINDEX !== "1";
test("publisher verification, ads.txt and Auto ads loader", async ({
  request,
  page,
}) => {
  const record = await request.get("/ads.txt");
  expect(record.status()).toBe(200);
  expect(record.headers()["content-type"]).toContain("text/plain");
  expect((await record.text()).trim()).toBe(
    "google.com, pub-5861439148430042, DIRECT, f08c47fec0942fa0",
  );
  let requests = 0;
  await page.route(
    "https://pagead2.googlesyndication.com/**",
    async (route) => {
      expect(route.request().url()).toBe(script);
      requests++;
      await route.fulfill({
        contentType: "application/javascript",
        body: "/* simulated AdSense loader */",
      });
    },
  );
  for (const path of [
    "/",
    "/master-editor",
    "/bgremover",
    "/pdf/editor",
    "/image/compressor",
    "/image",
  ]) {
    await page.goto(path);
    await expect(
      page.locator('head meta[name="google-adsense-account"]'),
    ).toHaveAttribute("content", client);
    await expect(
      page.locator('head meta[name="google-site-verification"]').first(),
    ).toBeAttached();
    const loader = page.locator('script[src*="adsbygoogle.js"]');
    await expect(loader).toHaveCount(enabled ? 1 : 0);
    if (enabled) {
      await expect(loader).toHaveAttribute("src", script);
      await expect(loader).toHaveAttribute("crossorigin", "anonymous");
      await expect(loader).toHaveAttribute("async", "");
    }
    await expect(page.locator("ins.adsbygoogle")).toHaveCount(0);
    if (
      [
        "/master-editor",
        "/bgremover",
        "/pdf/editor",
        "/image/compressor",
      ].includes(path)
    )
      await expect(
        page.locator("[google-side-rail-overlap=false]").first(),
      ).toBeAttached();
  }
  expect(requests).toBe(enabled ? 6 : 0);
});
