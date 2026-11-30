// Does a viewport pan or zoom reset the shuffled tile layout? (It would if the
// runtime handed the product a new values object on every viewport change.)
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const result = {};
  for (const [name, url] of [["orig", "http://127.0.0.1:4301/"], ["rebuilt", "http://127.0.0.1:4303/"]]) {
    const context = await browser.newContext({ viewport: { width: 2600, height: 1300 }, reducedMotion: "no-preference" });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.waitForSelector("[data-studio-room]");
    await page.waitForFunction(() => document.querySelectorAll("[data-studio-room] img").length >= 9);
    const slots = () => page.evaluate(() => [...document.querySelectorAll('[data-studio-room] [class*="_tileSlot_"]')].map((slot) => getComputedStyle(slot).transform));
    const changed = (a, b) => a.filter((value, index) => value !== b[index]).length;
    const control = page.locator('[data-toolcraft-control-target="tiles.interval"]');
    await control.locator('button[aria-label^="Edit "]').first().click();
    await control.getByRole("textbox").first().fill("0.4");
    await control.getByRole("textbox").first().press("Enter");
    await page.waitForTimeout(300);
    const initial = await slots();
    await page.waitForTimeout(6000);
    const shuffled = await slots();
    const box = await page.getByRole("application", { name: "Canvas viewport" }).boundingBox();
    const start = { x: box.x + 60, y: box.y + box.height - 40 };
    const beforePan = await slots();
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.down("Space");
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 30, start.y - 20, { steps: 3 });
    await page.mouse.up();
    await page.keyboard.up("Space");
    const afterPan = await slots();
    const offset = await page.evaluate(() => [document.querySelector("[data-toolcraft-canvas-world]").getAttribute("data-toolcraft-canvas-offset-x"), document.querySelector("[data-toolcraft-canvas-world]").getAttribute("data-toolcraft-canvas-offset-y")]);
    await page.waitForTimeout(1500);
    const beforeZoom = await slots();
    await page.getByRole("button", { exact: true, name: "Zoom in" }).click();
    const afterZoom = await slots();
    const zoom = await page.evaluate(() => document.querySelector("[data-toolcraft-canvas-world]").getAttribute("data-toolcraft-canvas-zoom"));
    result[name] = {
      tiles: initial.length,
      slotsMovedBy6sOfShuffle: changed(initial, shuffled),
      pan: { offset, slotsChangedAcrossPan: changed(beforePan, afterPan), slotsEqualToInitialAfterPan: initial.length - changed(initial, afterPan), slotsEqualToInitialBeforePan: initial.length - changed(initial, beforePan) },
      zoom: { zoom, slotsChangedAcrossZoom: changed(beforeZoom, afterZoom), slotsEqualToInitialAfterZoom: initial.length - changed(initial, afterZoom), slotsEqualToInitialBeforeZoom: initial.length - changed(initial, beforeZoom) },
    };
    await context.close();
  }
  console.log(JSON.stringify(result, null, 1));
  await browser.close();
})();
