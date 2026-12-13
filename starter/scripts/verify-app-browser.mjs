import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import spawn from "cross-spawn";

const MAX_P95_FRAME_MS = 85;
const MAX_STALL_FRAME_MS = 350;
const RUNTIME_INTERNAL_PREFIXES = ["canvas.", "export.", "runtime.", "appearance."];

function percentile(sorted, ratio) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * ratio) - 1));
  return sorted[idx];
}

async function expandPanelSections(page) {
  const buttons = page.locator('[data-toolcraft-controls-panel-shell] [data-toolcraft-panel-section] button[aria-expanded="false"]');
  const count = await buttons.count();
  for (let i = 0; i < count; i += 1) {
    const btn = buttons.nth(i);
    if (await btn.isVisible().catch(() => false)) {
      await btn.click().catch(() => {});
    }
  }
}

async function captureCanvasHash(page) {
  const canvasHost = page.locator('[data-slot="toolcraft-runtime-canvas"]').first();
  if (!(await canvasHost.isVisible().catch(() => false))) return null;
  const box = await canvasHost.boundingBox();
  if (!box || box.width < 20 || box.height < 20) return null;
  const png = await canvasHost.screenshot({ animations: "allow", timeout: 10_000 });
  return { bytes: png.length, raw: png };
}

function buffersDiffer(left, right) {
  if (!left || !right) return false;
  if (left.length !== right.length) return true;
  for (let i = 0; i < left.length; i += 1) {
    if (left[i] !== right[i]) return true;
  }
  return false;
}

async function measureSliderDrag(page, group, target) {
  const track = group.locator('[data-slot="slider-track"]').first();
  await track.scrollIntoViewIfNeeded();
  const box = await track.boundingBox();
  if (!box || box.width < 10) return null;

  const beforeShot = await captureCanvasHash(page);
  await page.evaluate(() => {
    window.__tcFrameDeltas = [];
    window.__tcMeasuring = true;
    let last = performance.now();
    const tick = (now) => {
      if (!window.__tcMeasuring) return;
      window.__tcFrameDeltas.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  const y = box.y + box.height / 2;
  const startX = box.x + box.width * 0.2;
  const endX = box.x + box.width * 0.85;
  await page.mouse.move(startX, y);
  await page.mouse.down();
  const steps = 14;
  for (let step = 1; step <= steps; step += 1) {
    const x = startX + ((endX - startX) * step) / steps;
    await page.mouse.move(x, y);
    await page.waitForTimeout(16);
  }
  const deltas = await page.evaluate(() => {
    window.__tcMeasuring = false;
    return (window.__tcFrameDeltas ?? []).slice(1);
  });
  const midShot = await captureCanvasHash(page);
  await page.mouse.up();
  await page.waitForTimeout(30);
  const sorted = [...deltas].sort((a, b) => a - b);
  const p50 = Number(percentile(sorted, 0.5).toFixed(1));
  const p95 = Number(percentile(sorted, 0.95).toFixed(1));
  const max = Number((sorted.at(-1) ?? 0).toFixed(1));
  const fps = p50 > 0 ? Math.round(1000 / p50) : 0;
  const visualChanged = buffersDiffer(beforeShot?.raw, midShot?.raw);

  return { fps, frames: deltas.length, kind: "slider", max, p50, p95, target, visualChanged };
}

async function testSwitchToggle(page, group, target) {
  const sw = group.locator('[data-slot="switch"]').first();
  await sw.scrollIntoViewIfNeeded();
  const beforeChecked = await sw.getAttribute("aria-checked");
  const beforeCount = await page.locator("[data-toolcraft-control-target]").count();
  await sw.click();
  await page.waitForTimeout(80);
  const afterChecked = await sw.getAttribute("aria-checked");
  const afterCount = await page.locator("[data-toolcraft-control-target]").count();
  return {
    afterChecked,
    beforeChecked,
    changed: beforeChecked !== afterChecked,
    conditionalDelta: afterCount - beforeCount,
    kind: "switch",
    target,
  };
}

async function checkExports(page) {
  const sticky = page.locator('[data-slot="toolcraft-panel-sticky-actions"] button');
  const count = await sticky.count();
  const results = [];
  for (let i = 0; i < count; i += 1) {
    const button = sticky.nth(i);
    const label = ((await button.innerText().catch(() => "")) || "").trim();
    if (!/\bExport\b/i.test(label)) continue;
    const isVideo = /\b(?:MP4|WebM|Video)\b/i.test(label);
    const timeout = isVideo ? 45_000 : 15_000;
    const downloadPromise = page.waitForEvent("download", { timeout });
    await button.click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const bytes = filePath ? (await fs.stat(filePath)).size : 0;
    if (bytes <= 0) {
      throw new Error(`Export "${label}" produced an empty file.`);
    }
    results.push({ bytes, filename: download.suggestedFilename(), label });
  }
  return results;
}

function installChromium(rootDir) {
  console.log("[toolcraft verify] Installing Playwright Chromium browser...");
  const binPath = path.join(
    rootDir,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "playwright.cmd" : "playwright",
  );
  return new Promise((resolve, reject) => {
    const child = spawn(binPath, ["install", "chromium"], { cwd: rootDir, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`playwright install chromium exited with code ${code ?? 1}`));
    });
  });
}

async function launchChromium(rootDir) {
  const attempts = [
    { channel: "chromium", headless: true },
    { headless: true },
  ];
  let lastError;
  for (const options of attempts) {
    try {
      return await chromium.launch(options);
    } catch (error) {
      lastError = error;
    }
  }
  if (!/Executable doesn't exist/i.test(String(lastError?.message ?? lastError))) {
    throw lastError;
  }
  await installChromium(rootDir);
  return chromium.launch({ channel: "chromium", headless: true }).catch(() =>
    chromium.launch({ headless: true }),
  );
}

export async function verifyAppInBrowser({
  checkExport = true,
  checkReload = true,
  controlsFilter = null,
  mode = "full",
  rootDir = process.cwd(),
  url,
}) {
  const browser = await launchChromium(rootDir);
  const pageErrors = [];
  const consoleErrors = [];

  try {
    const context = await browser.newContext({
      acceptDownloads: true,
      viewport: { height: 760, width: 1280 },
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const locUrl = msg.location()?.url ?? "";
      if (locUrl.endsWith("/favicon.ico")) return;
      consoleErrors.push(msg.text());
    });

    await page.goto(url, { timeout: 25_000, waitUntil: "load" });
    try {
      await page.locator('[data-slot="toolcraft-runtime-canvas"]').first().waitFor({
        state: "visible",
        timeout: 15_000,
      });
    } catch (waitError) {
      const bodyPreview = await page.evaluate(() => document.body?.innerText?.slice(0, 400) ?? "").catch(() => "");
      const details = [
        ...pageErrors.map((e) => `pageerror: ${e}`),
        ...consoleErrors.map((e) => `console.error: ${e}`),
        bodyPreview ? `body: ${bodyPreview}` : "",
      ].filter(Boolean);
      throw new Error(
        `App canvas did not become visible at ${url}.${details.length ? `\n${details.join("\n")}` : ""}`,
        { cause: waitError },
      );
    }
    await page.waitForTimeout(350);

    const initialShot = await captureCanvasHash(page);
    if (!initialShot || initialShot.bytes < 200) {
      throw new Error("Toolcraft canvas surface did not render visible content.");
    }

    await expandPanelSections(page);
    const collectMatchingControls = async (kind) => {
      const groups = page.locator("[data-toolcraft-control-target]");
      const count = await groups.count();
      const found = [];
      for (let i = 0; i < count; i += 1) {
        const group = groups.nth(i);
        const target = (await group.getAttribute("data-toolcraft-control-target")) ?? "";
        if (!target || RUNTIME_INTERNAL_PREFIXES.some((prefix) => target.startsWith(prefix))) {
          continue;
        }
        const text = ((await group.innerText().catch(() => "")) || "").toLowerCase();
        if (controlsFilter && controlsFilter.length > 0) {
          const matches = controlsFilter.some(
            (needle) => target.toLowerCase().includes(needle.toLowerCase()) || text.includes(needle.toLowerCase()),
          );
          if (!matches) continue;
        }
        const slot = kind === "slider" ? '[data-slot="slider-track"]' : '[data-slot="switch"]';
        if ((await group.locator(slot).count()) > 0) {
          const stableGroup = page.locator(`[data-toolcraft-control-target=${JSON.stringify(target)}]`).first();
          found.push({ group: stableGroup, target });
        }
      }
      return found;
    };

    const totalControls = await page.locator("[data-toolcraft-control-target]").count();
    const switches = await collectMatchingControls("switch");
    const switchLimit = controlsFilter ? switches.length : mode === "quick" ? 1 : 2;
    const switchMetrics = [];
    for (const item of switches.slice(0, switchLimit)) {
      switchMetrics.push(await testSwitchToggle(page, item.group, item.target));
    }

    // Re-collect sliders after toggling switches so conditional child sliders can be tested too.
    const sliders = await collectMatchingControls("slider");
    const sliderLimit = controlsFilter ? sliders.length : mode === "quick" ? 2 : 5;
    const sliderMetrics = [];
    for (const item of sliders.slice(0, sliderLimit)) {
      const metric = await measureSliderDrag(page, item.group, item.target);
      if (metric) sliderMetrics.push(metric);
    }

    const lagViolations = [];
    for (const m of sliderMetrics) {
      console.log(
        `  [slider] ${m.target}: p50=${m.p50}ms (~${m.fps} FPS), p95=${m.p95}ms, max=${m.max}ms, visualChanged=${m.visualChanged}`,
      );
      if (m.p95 > MAX_P95_FRAME_MS || m.max > MAX_STALL_FRAME_MS) {
        lagViolations.push(
          `Slider "${m.target}" lagged during drag (p95=${m.p95}ms > ${MAX_P95_FRAME_MS}ms or max=${m.max}ms > ${MAX_STALL_FRAME_MS}ms).`,
        );
      }
    }
    for (const s of switchMetrics) {
      console.log(
        `  [switch] ${s.target}: ${s.beforeChecked} -> ${s.afterChecked} (controls delta: ${s.conditionalDelta})`,
      );
      if (!s.changed) {
        lagViolations.push(`Switch "${s.target}" did not toggle state on click.`);
      }
    }

    const exports = checkExport ? await checkExports(page) : [];
    for (const exp of exports) {
      console.log(`  [export] ${exp.label}: ${exp.filename} (${exp.bytes} bytes)`);
    }

    if (checkReload) {
      await page.reload({ timeout: 25_000, waitUntil: "load" });
      await page.locator('[data-slot="toolcraft-runtime-canvas"]').first().waitFor({
        state: "visible",
        timeout: 15_000,
      });
    }

    if (pageErrors.length > 0 || consoleErrors.length > 0) {
      throw new Error(
        `Browser runtime errors detected:\n${[...pageErrors, ...consoleErrors].map((e) => `- ${e}`).join("\n")}`,
      );
    }
    if (lagViolations.length > 0) {
      throw new Error(`Control responsiveness check failed:\n${lagViolations.map((e) => `- ${e}`).join("\n")}`);
    }

    return {
      exports,
      sliderMetrics,
      switchMetrics,
      totalControls,
    };
  } finally {
    await browser.close();
  }
}
