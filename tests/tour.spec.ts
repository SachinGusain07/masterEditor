import { test, expect } from "@playwright/test";
for (const width of [375, 1366])
  test("PDF guided tour at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto("/pdf/editor");
    await expect(page.locator(".rail h3").first()).toHaveText("PDF tools");
    const button = page.getByRole("button", {
      name: "Learn how this editor works",
    });
    const tour = page.getByRole("dialog", { name: "Editor tour" });
    await expect(button).toBeInViewport();
    expect((await button.boundingBox())!.width).toBeGreaterThan(190);
    await button.click();
    await expect(tour).toContainText("Open your file");
    await tour.getByText("Skip").click();
    await expect(tour).toHaveCount(0);
    await expect(page.getByLabel("Page preview")).toHaveCount(0);
    await button.click();
    for (const name of [
      "Open your file",
      "Create a page",
      "Navigate pages",
      "Position your edits",
      "Add text",
      "Insert an image",
      "Add a signature",
      "Save your PDF",
    ]) {
      await expect(tour.locator("strong")).toHaveText(name);
      await expect(tour.locator(".tourRing")).toBeInViewport();
      await expect(tour.getByText("Done")).toBeInViewport({ ratio: 1 });
      expect(
        (await tour.getByText("Done").boundingBox())!.width,
      ).toBeGreaterThan(70);
      if (name === "Add text")
        await page.screenshot({ path: "test-results/tour" + width + ".png" });
      await tour.getByText("Done").click();
    }
    await expect(tour).toHaveCount(0);
    await expect(page.getByLabel("Page preview")).toHaveCount(0);
    await page.getByText("+ Blank page").click();
    await page.getByRole("button", { name: "Add text" }).click();
    await page.getByLabel("Text content").fill("Keep my edits");
    await button.click();
    await expect(tour).toContainText("Open your file");
    await page.keyboard.press("Escape");
    await expect(tour).toHaveCount(0);
    await expect(page.getByLabel("Text content")).toHaveValue("Keep my edits");
    await expect(page.getByText("Page 1 / 1")).toBeVisible();
  });
test("tour tracks current workspace", async ({ page }) => {
  await page.goto("/master-editor");
  await expect(page.locator(".rail h3").first()).toHaveText("Image tools");
  const start = page.getByText("Learn how this editor works");
  await start.click();
  const tour = page.getByRole("dialog", { name: "Editor tour" });
  await expect(tour).toContainText("JPG");
  await tour.getByText("Skip").click();
  await page.getByRole("button", { name: "Rotate PDF" }).click();
  await start.click();
  await expect(tour).toContainText("Open your file");
  await tour.getByText("Done").click();
  await tour.getByText("Done").click();
  await expect(tour).toContainText("Rotate the page");
  await tour.getByText("Skip").click();
});
