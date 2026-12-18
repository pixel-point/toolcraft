import { expect, test, type Page } from "@playwright/test";

async function clickAfterTooltipOpens(page: Page, name: string) {
  const button = page.getByRole("button", { name });
  const box = await button.boundingBox();
  if (!box) throw new Error(`${name} is not visible`);

  // A locator click can follow the button if the portal moves it out from under the pointer.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const tooltip = page.locator('[data-slot="tooltip-content"][data-open]');
  await expect(tooltip).toHaveText(name);
  await expect(tooltip).toHaveCSS("opacity", "1");
  expect(await button.boundingBox()).toEqual(box);
  await page.mouse.down();
  await page.mouse.up();
}

for (const { width, rows, duration } of [
  { width: 320, rows: 0, duration: 1 },
  { width: 566, rows: 3, duration: 8 },
  { width: 900, rows: 12, duration: 60 },
]) {
  test(`tooltips leave a grid-embedded panel in place at ${width}px (${rows} rows, ${duration}s)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 520 });
    await page.goto(`/e2e/fixtures/embedded-timeline.html?rows=${rows}&duration=${duration}`);
    const tracks = page.locator('[data-slot="timeline-expanded"]');
    await expect(tracks).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-slot="timeline-keyframe-row"]')).toHaveCount(rows);
    await expect(page.getByRole("slider")).toHaveAttribute("aria-valuemax", String(duration));

    await clickAfterTooltipOpens(page, "Collapse timeline panel");
    await expect(tracks).toHaveCount(0);
    await expect(page.locator('[data-slot="timeline-panel"]')).toHaveCSS("width", "256px");
    await clickAfterTooltipOpens(page, "Expand timeline panel");
    await expect(tracks).toBeVisible();
    await expect(page.getByRole("button", { name: "Collapse timeline panel" })).toBeVisible();
    await expect(page.locator('[data-slot="timeline-keyframe-row"]')).toHaveCount(rows);
  });
}
