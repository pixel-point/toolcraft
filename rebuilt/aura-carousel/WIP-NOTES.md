# WIP notes: aura-carousel rebuilt on the latest toolkit

Stopped on request before the task was finished. This folder is NOT the finished deliverable: there is no `REBUILD-REPORT.md` and no `compare/` yet. Everything below is measured unless it says "inferred" or "not run".

## State in one paragraph

The product is ported: `overlay/` over a copy of `starter/` typechecks, builds, runs, and shows the same scene (the WebGL rail's backing pixels at defaults are byte-identical to the original's). `assemble.sh` works and the assembled copy's toolkit matches the starter's signed manifest. The comparison driver is written and about half run; its results are not collected into `compare/`, and the report is not written.

## Done

- `overlay/` (81 files): the adapted product. 7 files replace starter files (`docs/toolcraft/agent-worklog.md`, `e2e/app-controls.spec.ts`, `src/app/app-acceptance-data.ts`, `app-composition.tsx`, `app-performance.ts`, `app-schema.test.ts`, `app-schema.ts`); 74 are new (`src/app/dispersion-carousel/**`, `public/assets/dispersion-carousel/**`, product docs, product e2e specs, `docs/agent-journal/**` from the worklog import, `vercel.json`, `package-lock.json`).
- `assemble.sh`, `removed.txt` (empty on purpose, see "Decisions").
- Product changes, by cause:
  - New product API (`product-base-validation.ts`): `defineToolcraft({ defaults, base, modules: [imageExportModule()] })`; authored Image Export section, export action, `export.png`, `persistence.key/version/include`, `settingsTransfer.appId` removed. `settingsTransfer.fileName` and both `additionalValueTargets: ["carousel.scroll"]` kept.
  - `composeToolcraftApp(appSchema, { scene, renderer })`; `modelPresentation: { mode: "runtime" }` dropped.
  - Scene frame: `sceneBoundsProvider: ({ state }) => [getToolcraftFiniteArtboardRect(state.canvas.size)]` (see "Decisions", item 1).
  - Runtime owns the background: `shouldIncludeToolcraftPreviewBackground` and the surface `backgroundColor` removed from the renderer.
  - Read-only state in `dispersion-carousel-export.ts` and `dispersion-carousel-values.ts` (types only).
  - Pipeline: the preview pass declares `gpu` (`render`, `sampled-textures`, `stateless`, surfaces preview and export) and `sceneBounds: intrinsic`.
  - Readiness: `exportIntent.svg`, `selectionScope: global` on the seven panel property entries, `finiteSelectors` on every inventory entry, inventory id `image-export` renamed to `runtime.image-export`.
  - Acceptance rows: `browser: { budget, file, testName }`; `infinityCanvasCoverage: "mode-continuity-and-restoration"`.
  - Performance model: `rendererTechnique.gpu` (native WebGL, `browser-compatibility` exception) for preview and export.
  - Product tests adapted where the contract moved (section id, browser descriptor, persistence key no longer product-owned).
  - Product e2e specs adapted mechanically: `test.setTimeout` removed, new Infinity helper signatures, preview background read from the runtime layer, Space held for canvas pan. Their stale expectations (for instance `edgeWidth: "30.00"`, export height 1439) are the original's and were left alone.
  - Worklog: legacy worklog imported with `node scripts/toolcraft-journal.mjs import` (33 entries, byte-exact archive), then one new Decision Trail entry and `Active change`.

## Half done

- Comparison (`compare/`): four scripts are written (appendix of this file). `driver.cjs` ran once with an older version of three stages; `cross.cjs` and `compare.cjs` have never run. Nothing is committed under `compare/`.
- Driver results so far (headless Chromium, SwiftShader, viewport 2560×1300, device scale 1):
  - On both sides `defaults`, `infinity`, `backgroundOff`, `exports`, `interaction`, `canvasSize`, `pan` and `conditions` ran. `states` failed on its fourth recipe (after three captures) and `settings` failed, both on a 30-second stillness timeout after a click on "Next slide".
  - After that run, `states`, `settings` and `interaction` were reworked (wait for the persisted position, reload, then capture at rest) and the stillness timeout raised to 180 s. The reworked stages are untested. No settings export/import result exists yet, in either direction.

## Not started

- `REBUILD-REPORT.md`.
- `compare/` output (pictures, JSON), and its size check (limit 15 MB).
- Verification on a FRESH assembly with an install. The checks below ran on the working copy the overlay was extracted from. `assemble.sh` itself ran once: `diff -rq starter <assembled>` lists only the 7 replaced product files and 20 product-only entries, and all 1875 hashes of the starter's manifest (877 toolkit files, 998 protected files) match in the assembled copy.
- A no-lockfile install of the assembled app (expected to show the two known `tsc` errors).
- Running any Playwright spec of the product through the toolkit's own harness.
- The live demo check: toolcraft.sh is not reachable from this environment (the network proxy answers 403).

## Checks that ran and their results

Original (`examples/aura-carousel`, `npm ci` with its own lockfile):

- `tsc -p tsconfig.json --noEmit`: 0 errors. `vite build`: ok.
- `vitest run src`: 8 failed, 425 passed (433); 5 files failed, 71 passed. The eight:
  1. `app-acceptance.base-coverage.test.ts` "requires acceptance coverage for every visible schema control": `referenceFeatureInventory "reference.figma-composition" status "intentionally-changed" requires userApprovedChangeReason.`
  2. same file, "requires generated product apps to publish a control section inventory": same message.
  3. `app-schema.test.ts` "declares production reload coverage for every persisted slice": same message.
  4. `app-acceptance.product-worklog.test.ts`: 34 messages about legacy Decision Trail entries.
  5. `app-performance.gates.test.ts` "requires structurally valid performance coverage for functional delivery": `rendererPipeline animation-frame must not invalidate expensive pass "dispersion-carousel.preview" (pixel-transform)...`
  6. same file, "maps every product production module to current renderer pass ownership": `No free port found at or above 3002` (this environment has no IPv6 loopback, see "Traps").
  7. `app-performance.lifecycle.test.ts` "publishes separate functional acceptance and performance gates": `verify:delivery` is the gallery workflow script.
  8. same file, "documents adaptive delivery routing without command-shaped authority": the old docs match `/\bTier (?:N|[0-4])\b/`.
- Its own full `check-toolcraft-integrity.mjs`: fails with one finding, `added docs/toolcraft/gallery-migration-notes.json`. Its `check-toolcraft-code-health.mjs`: passed (32 files). Its docs check: passed.

Pristine starter (copy, `npm install` without a lockfile): `tsc` shows exactly the two known errors (`timeline-keyframe-row.tsx(326,21)`, `timeline-panel.tsx(391,7)`); `vitest run src`: 711 passed, 9 skipped (720), exit 0.

Rebuilt working copy (starter + overlay, install from the overlay's lockfile):

- `tsc -p tsconfig.json --noEmit`: 0 errors. With this lockfile `csstype` is 3.2.3 and the two known errors do not appear; a fresh install resolves 3.2.4 and shows them.
- `vitest run src`: 5 failed, 718 passed, 9 skipped (732); 4 files failed, 102 passed, 9 skipped. All five are numbers 1 to 5 of the original's list, same test names; number 4 now reports 11 messages, all about the legacy entries (the new entry adds none). Numbers 6 to 8 do not fail here.
- `check-toolcraft-integrity.mjs --platform-only`: passed (877 files). `check-toolcraft-docs.mjs`: passed.
- Full `check-toolcraft-integrity.mjs`: fails with 38 product-boundary findings in `dispersion-carousel-export.ts`, `-navigation.ts`, `-renderer.tsx`, `-textures.ts`, `-webgl.ts` (imperative DOM, raw `<button>`/`<div>` hosts, canvas and WebGL host access). Full `check-toolcraft-code-health.mjs`: fails with the same boundary findings and nothing else. Not fixed on purpose (brief, point 8). No stack overflow.
- `vite build`: ok.

## What the partial comparison measured

- Defaults: the rail canvas backing PNG (3840×1376) is byte-identical on both sides and stable across a reload on both.
- Three product states, backing PNGs byte-identical on both sides: Style Prism with Warp 40 and Face width 60; Edge width 30 with Dispersion 150, Blur 12, Hue 180, Spectrum 1; Text effect off with Wave off. Also byte-identical: the backing after a 300 px mouse drag, and after typing canvas width 1280.
- Page pixels of the product surface at defaults: 162 pixels differ by one level, all inside the navigation pill (x 1588–1695, y 216–261). Inferred cause: the surface is now transparent over the runtime's background layer, so the pill's translucent fills blend in a different layer.
- Exports: same file names (`aura-carousel.png`, `aura-carousel.jpg`) and sizes (2K 2048×1103, 4K 4096×2206). Heading rows are identical; rail rows differ below one pixel: 2K PNG 8.8 % of pixels, mean 1.7 levels where they differ, max 16; 4K 8.2 %, max 32. Inferred cause: the old runtime scaled the export context uniformly by `pixelRatio`, the latest one fits each axis exactly (`canvas / outputFrame`), and the product resamples its rail snapshot into the frame.
- Export button: the original keeps "Export PNG" after JPG is selected; the rebuilt one says "Export JPG".
- Background off: both surfaces transparent. In the rebuilt app the Workspace dots show through (18,104 page pixels differ, max 24). JPG export is unchanged by Background on each side.
- Infinity, original: the scene becomes 2304×1034 with its top-left corner at the viewport centre, backing 4608×1376; turning Background off switches Infinity off and disables its switch. Infinity, rebuilt: frame and backing unchanged (1920×1034); Background off leaves Infinity on; its 2K export is byte-identical to its finite 2K export. On both, turning Infinity off restores the default pixels.
- Carousel drag, both sides: a 300 px mouse drag on the rail moves the position 1856.000 → 2156.000, the canvas offset stays (0, 0), and the position is 2156.000 after a reload. ArrowRight on the focused rail ends at 0.000 on both. Readings taken while the arrow tween or the idle snap was still running differ and prove nothing (the stage was reworked for this).
- Typed canvas width 1280: the original keeps height 1034; the rebuilt app keeps the 960:517 ratio and sets height 689. Typed height 800 after that: original 1280×800, rebuilt 1485×800. Preset 16:9 gives 1920×1080 on both.
- Canvas pan: a plain mouse drag on empty workspace pans the original by the drag (90, 55) and does not move the rebuilt canvas; with Space held it pans both. A wheel step pans both by the same amount; Ctrl+wheel zooms both to 220 %.
- Conditions, same on both: Wave off removes Kind, Strength, Length and Blur; Style Prism adds Face width and Sharpness; Infinity on removes Aspect ratio, Canvas width and Canvas height; Background color stays while Background is off. Different: with Background off the original's Infinity switch is `aria-disabled`, the rebuilt one is not; the rebuilt panel always has the Workspace select.
- Panel, from each side's resolved schema (`npx vite-node` dump): the rebuilt app has a headerless `runtime.defaults` row (Import Settings, then Export Settings; the original shows Export first) and a titled, collapsible "Settings" section; a Workspace select (Blanc, Dots; default Dots) beside Background color; Ratio W / Ratio H fields for the Custom aspect ratio; Image Export is section `runtime.image-export` with control ids `imageFormat` and `imageResolution` (original: `image-export`, `format`, `resolution`). Every product control keeps target, label, default and condition; a field-by-field diff (`compare.cjs`) has not run.
- Identity: storage key `toolcraft:aura-carousel:state:v8` → `toolcraft:toolcraft:state:v2`; settings `appId` `aura-carousel` → `toolcraft`; page title "Aura Carousel" → "Toolcraft"; panel title and settings file name stay the product's.

## Decisions the next session should confirm or revisit

1. One scene frame, the artboard, in both modes. The old runtime used the product's provider only in Infinity, so the original shows a 2304×1034 track at world (0,0) there. The latest docs (`core/runtime-boundary.md`, `core/setup-export.md`) and the protected `mode-continuity-and-restoration` recipe (`e2e/browser-infinity-canvas-evidence.ts`: every observation must have the same world rectangle) want one frame. Keeping the original's Infinity pixels is possible with `state.canvas.mode === "infinite" ? [{ x: 0, y: 0, width: 2304, height: 1034 }] : [getToolcraftFiniteArtboardRect(state.canvas.size)]`, at the price of that recipe. Not tried in a browser.
2. `.header { background-color: inherit }` is unchanged in the stylesheet and now inherits transparent, because the surface no longer paints the background. In the original it hides the rail's top bleed under the heading box while Background is on. Not measured.
3. `src/app/app-schema.test.ts` is kept and adapted, not deleted: in this example it is a product suite ("Dispersion Carousel schema"), not the starter's template test, and the example's manifest does not protect it. This departs from point 1 of the brief; `removed.txt` is therefore empty.
4. Not carried: `src/app/app-verification-impact.json`, `toolcraft-release.json`, `scripts/gallery-feature-catalog.json`, `docs/toolcraft/gallery-migration-notes.json`, `.agents/skills/**` (data of the old runtime's lifecycle and gallery workflow; the latest integrity check rejects extra files under `docs/toolcraft`). `@paper-design/*`, `@fontsource-variable/figtree` and `cmdk` are not added: no product source imports them. The rebuilt `package.json` is the starter's.
5. `overlay/package-lock.json` is the example's lockfile after `npm install` against the starter's `package.json`: shared packages keep the original's versions (React 19.2.8, `@base-ui/react` 1.7.0); only `@emotion/is-prop-valid` is added. A fresh install drifts (React 19.3.1, `@base-ui/react` 1.9.0).

## Exact next steps

1. Extract the scripts (below), then: `rebuilt/aura-carousel/assemble.sh <dir> && cd <dir> && npm ci`; `cd examples/aura-carousel && npm ci && npx vite build`; `cd <dir> && npx vite build`.
2. Serve both: `npx vite preview --host 127.0.0.1 --port 4101 --strictPort` in the example, port 4102 in `<dir>`.
3. Resolved schemas: copy `dump-schema.ts` into each app root as `.dump-schema.ts`, run `npx vite-node ./.dump-schema.ts > <out>/schema/original.json` (and `rebuilt.json`), delete the copy.
4. `node driver.cjs http://127.0.0.1:4101/ http://127.0.0.1:4102/ <out>`, then `node cross.cjs` with the same arguments, then `node compare.cjs <out> rebuilt/aura-carousel/compare`. Fix what breaks; commit the scripts with the output; keep `<out>/raw` out of the repository.
5. Rerun `tsc`, `vitest run src`, both checks and `vite build` on the fresh assembly; repeat `diff -rq starter <dir>`.
6. Write `REBUILD-REPORT.md`, delete this file, commit, push.

## Traps

- No IPv6 loopback here (`::1` gives `EAFNOSUPPORT`): the toolkit's `findAvailablePort` fails, so `run-vite-on-free-port.mjs`, `playwright.config.ts` and one of the original's tests cannot run. Serve with plain `vite preview`.
- No `rsync`; `assemble.sh` uses `tar`.
- SwiftShader is slow. After any carousel motion the canvas takes minutes to settle and the last frame keeps a sub-pixel velocity streak: persist, reload, then capture. Set sliders by typing into the value field ("Edit … value" button), not by arrow keys. Select popups leave hidden items in the DOM: match `[data-slot="select-item"]:visible`.
- `tsc -p tsconfig.json` does not cover `e2e/`. A temporary config that includes it shows errors in the toolkit's own harness files and in the original's product specs on BOTH sides; they are not new.
- Fully transparent and nearly transparent PNG pixels make a plain RGBA diff report 255; compare premultiplied values for Background-off exports (`lib.diffPixels` does not do this yet).
- `package.json` scripts call `pnpm` in docs but the example ships an npm lockfile; everything here used npm.

## Appendix: scripts (not committed as files, on request)

Extract into the current folder:

```bash
node -e 'const fs=require("fs"),path=require("path");const s=fs.readFileSync(process.argv[1],"utf8");for(const m of s.matchAll(/<!-- BEGIN FILE: (.+?) -->\n~~~~\w*\n([\s\S]*?)\n~~~~\n<!-- END FILE -->/g)){fs.mkdirSync(path.dirname(m[1]),{recursive:true});fs.writeFileSync(m[1],m[2]+"\n");console.log("wrote",m[1]);}' path/to/WIP-NOTES.md
```

<!-- BEGIN FILE: compare/lib.cjs -->
~~~~js
// Shared helpers for the aura-carousel comparison driver.
// The same functions drive the original build and the rebuilt build.
const crypto = require("node:crypto");
const zlib = require("node:zlib");

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");

/** Runs before any page script: no blocking alert, no native file chooser, no real download. */
const INIT_SCRIPT = `(() => {
  const tc = { alerts: [], downloads: [], fileInputs: [], blobs: new Map() };
  window.__tc = tc;
  window.alert = (message) => { tc.alerts.push(String(message)); };
  const createObjectURL = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (object) => {
    const url = createObjectURL(object);
    if (object instanceof Blob) tc.blobs.set(url, object);
    return url;
  };
  const revokeObjectURL = URL.revokeObjectURL.bind(URL);
  URL.revokeObjectURL = (url) => { if (!tc.blobs.has(url)) revokeObjectURL(url); };
  const anchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function click() {
    if (this.hasAttribute("download") && this.href.startsWith("blob:")) {
      tc.downloads.push({ name: this.download, url: this.href });
      return undefined;
    }
    return anchorClick.call(this);
  };
  const inputClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function click() {
    if (this.type === "file") { tc.fileInputs.push(this); return undefined; }
    return inputClick.call(this);
  };
})();`;

const SURFACE = "[data-dispersion-carousel]";
const RAIL_CANVAS = "canvas[data-dispersion-carousel-canvas]";

function boundary(page, target) {
  return page.locator(`[data-toolcraft-control-target="${target}"]`);
}

async function openApp(browser, url, { viewport, deviceScaleFactor = 1 } = {}) {
  const context = await browser.newContext({
    deviceScaleFactor,
    viewport: viewport ?? { height: 1300, width: 2560 },
  });
  await context.addInitScript(INIT_SCRIPT);
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(`pageerror: ${String(error).slice(0, 300)}`));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`console.error: ${message.text().slice(0, 300)}`);
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector(`${SURFACE}[data-rail-renderer="webgl"]`, { timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
  return { consoleErrors, context, page };
}

/** SHA-256 of the rail canvas backing pixels, computed in the page. */
async function canvasHash(page) {
  return page.evaluate(async (selector) => {
    const canvas = document.querySelector(selector);
    if (!canvas) return null;
    const bytes = new TextEncoder().encode(canvas.toDataURL("image/png"));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }, RAIL_CANVAS);
}

/** Waits until the rail canvas stops changing: three equal samples 400 ms apart. */
async function waitStill(page, { timeoutMs = 180_000 } = {}) {
  const start = Date.now();
  let previous = null;
  let equal = 0;
  while (Date.now() - start < timeoutMs) {
    await page.waitForTimeout(400);
    const hash = await canvasHash(page);
    if (hash !== null && hash === previous) {
      equal += 1;
      if (equal >= 2) return hash;
    } else {
      equal = 0;
    }
    previous = hash;
  }
  throw new Error("The rail canvas did not become still.");
}

/** The rail canvas BACKING pixels as PNG bytes (canvas.toDataURL). */
async function canvasPng(page) {
  const dataUrl = await page.evaluate(
    (selector) => document.querySelector(selector).toDataURL("image/png"),
    RAIL_CANVAS,
  );
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
}

async function readScene(page) {
  return page.evaluate(([surfaceSelector, canvasSelector]) => {
    const rect = (element) => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { height: r.height, width: r.width, x: r.x, y: r.y };
    };
    const surface = document.querySelector(surfaceSelector);
    const canvas = document.querySelector(canvasSelector);
    const world = document.querySelector("[data-toolcraft-canvas-world]");
    const mode = document.querySelector("[data-toolcraft-canvas-mode]");
    const productScene = document.querySelector("[data-toolcraft-product-scene]");
    const finiteBackground = document.querySelector("[data-toolcraft-finite-background-layer]");
    const viewport = document.querySelector('[data-slot="toolcraft-runtime-canvas"]');
    const header = document.querySelector("[data-carousel-header]");
    const data = {};
    if (surface) for (const { name, value } of surface.attributes) if (name.startsWith("data-")) data[name] = value;
    return {
      canvasBacking: canvas ? { cssHeight: canvas.clientHeight, cssWidth: canvas.clientWidth, height: canvas.height, width: canvas.width } : null,
      canvasMode: mode?.getAttribute("data-toolcraft-canvas-mode") ?? null,
      devicePixelRatio: window.devicePixelRatio,
      finiteBackgroundLayer: finiteBackground ? { color: getComputedStyle(finiteBackground).backgroundColor, rect: rect(finiteBackground) } : null,
      headerBackground: header ? getComputedStyle(header).backgroundColor : null,
      productSceneStatus: productScene?.getAttribute("data-toolcraft-product-scene-status") ?? null,
      productSceneStyle: productScene ? { height: productScene.style.height, left: productScene.style.left, top: productScene.style.top, width: productScene.style.width } : null,
      surfaceBackground: surface ? getComputedStyle(surface).backgroundColor : null,
      surfaceData: data,
      surfaceRect: rect(surface),
      viewportBackground: viewport ? getComputedStyle(viewport).backgroundColor : null,
      viewportInfiniteBackgroundAttr: viewport?.getAttribute("data-toolcraft-infinite-background-color") ?? null,
      workspaceDots: document.querySelector('[data-slot="canvas-dot-pattern"]') !== null,
      world: world
        ? {
            offsetX: Number(world.getAttribute("data-toolcraft-canvas-offset-x")),
            offsetY: Number(world.getAttribute("data-toolcraft-canvas-offset-y")),
            zoom: Number(world.getAttribute("data-toolcraft-canvas-zoom")),
          }
        : null,
    };
  }, [SURFACE, RAIL_CANVAS]);
}

/** Reads the workspace the runtime persisted in localStorage (key and shape differ per toolkit). */
async function readPersisted(page) {
  return page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key.startsWith("toolcraft:")) continue;
      try { out[key] = JSON.parse(localStorage.getItem(key)); } catch { out[key] = localStorage.getItem(key); }
    }
    return out;
  });
}

function pickPersistedState(persisted) {
  const key = Object.keys(persisted).find((candidate) => /:state:/u.test(candidate));
  return key ? { key, value: persisted[key] } : { key: null, value: null };
}

async function setSwitch(page, target, on) {
  const toggle = boundary(page, target).locator('[role="switch"]');
  await toggle.scrollIntoViewIfNeeded();
  if ((await toggle.getAttribute("aria-checked")) !== String(on)) await toggle.click();
  await page.waitForTimeout(150);
}

async function setSegmented(page, target, label) {
  const button = boundary(page, target).locator('[data-slot="toggle-group-item"]', { hasText: label });
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await page.waitForTimeout(150);
}

async function listSelectOptions(page, target) {
  const combobox = boundary(page, target).locator('[role="combobox"]');
  await combobox.scrollIntoViewIfNeeded();
  await combobox.click();
  const items = page.locator('[data-slot="select-item"]:visible');
  await items.first().waitFor({ state: "visible" });
  const options = await items.allInnerTexts();
  await page.keyboard.press("Escape");
  await items.first().waitFor({ state: "hidden" }).catch(() => undefined);
  await page.waitForTimeout(200);
  return options.map((option) => option.trim());
}

async function setSelect(page, target, label) {
  const combobox = boundary(page, target).locator('[role="combobox"]');
  await combobox.scrollIntoViewIfNeeded();
  await combobox.click();
  const option = page.locator('[data-slot="select-item"]:visible').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`, "u") }).last();
  await option.waitFor({ state: "visible" });
  await option.click();
  await page.waitForTimeout(250);
}

/** Sets a slider to an exact value by typing it into the slider's value field (same UI on both sides). */
async function setSlider(page, target, value) {
  const control = boundary(page, target);
  const input = control.locator('input[type="range"]');
  const edit = control.locator('button[aria-label^="Edit "]');
  await edit.scrollIntoViewIfNeeded();
  await edit.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(String(value));
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    ([selector, wanted]) => {
      const element = document.querySelector(selector);
      return element !== null && Math.abs(Number(element.getAttribute("aria-valuenow")) - wanted) < 1e-9;
    },
    [`[data-toolcraft-control-target="${target}"] input[type="range"]`, value],
    { timeout: 10_000 },
  );
  return Number(await input.getAttribute("aria-valuenow"));
}

async function typeText(page, target, text) {
  const input = boundary(page, target).locator("input").first();
  await input.scrollIntoViewIfNeeded();
  await input.fill(String(text));
  await input.press("Enter");
  await page.waitForTimeout(400);
}

async function readTextInput(page, target) {
  const input = boundary(page, target).locator("input").first();
  return (await input.count()) ? input.inputValue() : null;
}

/** Dumps the rendered panel: every section and control as the user sees it. */
async function dumpPanel(page) {
  return page.evaluate(() => {
    const text = (element) => (element ? element.textContent.replace(/\s+/gu, " ").trim() : null);
    const sections = [];
    const sectionElements = [...document.querySelectorAll("section")].filter((section) =>
      section.querySelector("[data-toolcraft-control-target]") ||
      [...section.attributes].some((attribute) => attribute.name.startsWith("data-toolcraft-control")),
    );
    const seen = new Set();
    const describeControl = (element) => {
      const target = element.getAttribute("data-toolcraft-control-target");
      const id = element.getAttribute("data-toolcraft-control-id");
      const label = text(element.querySelector('[data-slot="template-field-label-text"]')) ?? text(element.querySelector('[data-slot="label"]'));
      const range = element.querySelector('input[type="range"]');
      const toggle = element.querySelector('[role="switch"]');
      const combobox = element.querySelector('[role="combobox"]');
      const segments = [...element.querySelectorAll('[data-slot="toggle-group-item"]')];
      const buttons = [...element.querySelectorAll('[data-slot="panel-actions"] button')];
      const textInputs = [...element.querySelectorAll('input[data-slot="input"]')];
      const help = element.querySelector("[data-control-field-help]");
      let kind = "unknown";
      const out = { hasHelp: help !== null, id, label, target };
      if (range) {
        kind = "slider";
        const valueButton = element.querySelector('button[aria-label^="Edit "]');
        out.slider = {
          displayed: text(valueButton),
          max: Number(range.max),
          min: Number(range.min),
          step: Number(range.step),
          value: Number(range.value),
          variant: element.querySelector('[data-slot="slider"]')?.getAttribute("data-variant") ?? null,
          markers: element.querySelectorAll('[data-slot="slider-marker"]').length,
          editable: valueButton !== null,
        };
      } else if (toggle) {
        kind = "switch";
        out.checked = toggle.getAttribute("aria-checked") === "true";
      } else if (segments.length > 0) {
        kind = "segmented";
        out.options = segments.map((segment) => text(segment));
        out.selected = text(segments.find((segment) => segment.getAttribute("aria-pressed") === "true"));
      } else if (buttons.length > 0) {
        kind = "actions";
        out.buttons = buttons.map((button) => ({ icon: button.querySelector("[data-icon-name]")?.getAttribute("data-icon-name") ?? null, label: text(button), variant: button.getAttribute("data-variant") }));
      } else if (combobox) {
        kind = element.querySelector('[data-slot="canvas-aspect-ratio-control"]') ? "aspectRatio" : "select";
        out.selected = text(combobox.querySelector('[data-slot="select-value"]'));
        if (textInputs.length > 0) out.extraInputs = textInputs.map((input) => ({ ariaLabel: input.getAttribute("aria-label"), value: input.value }));
      } else if (element.querySelector('input[aria-label$=" hex"]')) {
        kind = "color";
        out.value = element.querySelector('input[aria-label$=" hex"]').value;
      } else if (textInputs.length > 0) {
        kind = "text";
        out.value = textInputs[0].value;
      }
      out.kind = kind;
      return out;
    };
    for (const section of sectionElements) {
      const attributes = {};
      for (const { name, value } of section.attributes) if (name.startsWith("data-")) attributes[name] = value;
      const anchor = section.getAttribute("data-toolcraft-controls-section-anchor");
      const header = section.querySelector('[data-slot="control-section-header"]');
      const body = section.querySelector('[data-slot="panel-section-collapsible-body"]');
      const controls = [...section.querySelectorAll("[data-toolcraft-control-target]")]
        .filter((element) => { if (seen.has(element)) return false; seen.add(element); return true; })
        .map(describeControl);
      const rows = [...section.querySelectorAll("[data-control-layout-group]")]
        .map((group) => ({
          columns: group.getAttribute("data-control-layout-columns"),
          layout: group.getAttribute("data-control-layout"),
          targets: [...group.querySelectorAll("[data-toolcraft-control-target]")].map((element) => element.getAttribute("data-toolcraft-control-target")),
        }))
        .filter((row) => row.targets.length > 0);
      sections.push({
        collapsed: section.getAttribute("data-collapsed"),
        collapseButton: header?.querySelector("[data-control-section-collapse-button]")?.getAttribute("aria-label") ?? null,
        controls,
        hasHeader: header !== null,
        id: anchor ? anchor.replace(/^toolcraft-controls-section-/u, "") : null,
        resetButton: header?.querySelector("[data-control-section-reset-button]")?.getAttribute("aria-label") ?? null,
        rows,
        sticky: body === null && header === null ? getComputedStyle(section).position : null,
        title: text(header?.querySelector('[data-slot="panel-title"]')),
      });
    }
    const orphanControls = [...document.querySelectorAll("[data-toolcraft-control-target]")].filter((element) => !seen.has(element)).map(describeControl);
    const header = document.querySelector('[data-slot="properties-panel-header"]');
    return {
      orphanControls,
      panelHeader: header ? { buttons: [...header.querySelectorAll("button[aria-label]")].map((button) => button.getAttribute("aria-label")), title: text(header.querySelector("h1, h2, [data-slot='properties-panel-title']")) ?? text(header) } : null,
      sections,
      toolbarButtons: [...document.querySelectorAll('[data-slot="toolcraft-runtime-app"] button[aria-label]')]
        .filter((button) => !button.closest("section") && !button.closest('[data-slot="properties-panel-header"]') && !button.closest("[data-dispersion-carousel]"))
        .map((button) => button.getAttribute("aria-label")),
    };
  });
}

async function footerButtonLabel(page) {
  return boundary(page, "actions.output").locator("button").first().innerText();
}

/** Clicks the sticky export button and returns the captured download. */
async function exportArtifact(page, { timeoutMs = 240_000 } = {}) {
  const before = await page.evaluate(() => window.__tc.downloads.length);
  const started = Date.now();
  await boundary(page, "actions.output").locator("button").first().click();
  await page.waitForFunction((count) => window.__tc.downloads.length > count, before, { timeout: timeoutMs });
  const download = await readDownload(page, before);
  return { ...download, elapsedMs: Date.now() - started };
}

async function readDownload(page, index) {
  const result = await page.evaluate(async (downloadIndex) => {
    const { name, url } = window.__tc.downloads[downloadIndex];
    const blob = window.__tc.blobs.get(url);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + 0x8000));
    }
    return { base64: btoa(binary), mimeType: blob.type, name };
  }, index);
  return { bytes: Buffer.from(result.base64, "base64"), mimeType: result.mimeType, name: result.name };
}

async function exportSettings(page) {
  const before = await page.evaluate(() => window.__tc.downloads.length);
  await page.getByRole("button", { exact: true, name: "Export Settings" }).click();
  await page.waitForFunction((count) => window.__tc.downloads.length > count, before, { timeout: 15_000 });
  const download = await readDownload(page, before);
  return { json: JSON.parse(download.bytes.toString("utf8")), mimeType: download.mimeType, name: download.name, text: download.bytes.toString("utf8") };
}

/** Clicks Import Settings and hands the patched file input one JSON file. */
async function importSettings(page, text, fileName = "settings.json") {
  const alertsBefore = await page.evaluate(() => window.__tc.alerts.length);
  const inputsBefore = await page.evaluate(() => window.__tc.fileInputs.length);
  await page.getByRole("button", { exact: true, name: "Import Settings" }).click();
  await page.waitForFunction((count) => window.__tc.fileInputs.length > count, inputsBefore, { timeout: 10_000 });
  await page.evaluate(([index, content, name]) => {
    const input = window.__tc.fileInputs[index];
    const transfer = new DataTransfer();
    transfer.items.add(new File([content], name, { type: "application/json" }));
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, [inputsBefore, text, fileName]);
  await page.waitForTimeout(1200);
  const alerts = await page.evaluate((count) => window.__tc.alerts.slice(count), alertsBefore);
  return { accepted: alerts.length === 0, alerts };
}

// ---- exact PNG decoding (8-bit, non-interlaced, colour types 2 and 6) ----
function decodePng(buffer) {
  const signature = buffer.subarray(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a") throw new Error("Not a PNG file.");
  let offset = 8;
  let header = null;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString("latin1");
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      header = {
        bitDepth: data[8],
        colorType: data[9],
        height: data.readUInt32BE(4),
        interlace: data[12],
        width: data.readUInt32BE(0),
      };
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    offset += 12 + length;
  }
  if (!header) throw new Error("PNG has no IHDR.");
  if (header.bitDepth !== 8 || header.interlace !== 0 || ![2, 6].includes(header.colorType)) {
    throw new Error(`Unsupported PNG layout: ${JSON.stringify(header)}`);
  }
  const channels = header.colorType === 6 ? 4 : 3;
  const stride = header.width * channels;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const pixels = Buffer.alloc(header.width * header.height * 4);
  let previous = Buffer.alloc(stride);
  let current = Buffer.alloc(stride);
  for (let y = 0; y < header.height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? current[x - channels] : 0;
      const b = previous[x];
      const c = x >= channels ? previous[x - channels] : 0;
      let value = line[x];
      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      current[x] = value & 0xff;
    }
    for (let x = 0; x < header.width; x += 1) {
      const target = (y * header.width + x) * 4;
      pixels[target] = current[x * channels];
      pixels[target + 1] = current[x * channels + 1];
      pixels[target + 2] = current[x * channels + 2];
      pixels[target + 3] = channels === 4 ? current[x * channels + 3] : 255;
    }
    [previous, current] = [current, previous];
  }
  return { channels, height: header.height, pixels, width: header.width };
}

function describePixels(image) {
  const { height, pixels, width } = image;
  let transparent = 0;
  let opaque = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumA = 0;
  const count = width * height;
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3];
    if (alpha === 0) transparent += 1;
    else if (alpha === 255) opaque += 1;
    sumR += pixels[i];
    sumG += pixels[i + 1];
    sumB += pixels[i + 2];
    sumA += alpha;
  }
  return {
    height,
    meanRgba: [sumR / count, sumG / count, sumB / count, sumA / count].map((value) => Math.round(value * 1000) / 1000),
    opaquePixels: opaque,
    partlyTransparentPixels: count - opaque - transparent,
    pixelSha256: sha256(pixels),
    transparentPixels: transparent,
    width,
  };
}

/** Exact per-pixel comparison of two decoded images. */
function diffPixels(left, right) {
  if (left.width !== right.width || left.height !== right.height) {
    return { comparable: false, left: [left.width, left.height], right: [right.width, right.height] };
  }
  let differing = 0;
  let maxChannelDifference = 0;
  let sumAbs = 0;
  let over8 = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;
  const a = left.pixels;
  const b = right.pixels;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]), Math.abs(a[i + 3] - b[i + 3]));
    if (d !== 0) {
      differing += 1;
      sumAbs += d;
      if (d > maxChannelDifference) maxChannelDifference = d;
      if (d > 8) over8 += 1;
      const index = i / 4;
      const x = index % left.width;
      const y = (index - x) / left.width;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  const count = left.width * left.height;
  return {
    comparable: true,
    differingPixels: differing,
    differingShare: differing / count,
    differingBounds: differing ? { maxX, maxY, minX, minY } : null,
    identical: differing === 0,
    maxChannelDifference,
    meanDifferenceOverDifferingPixels: differing ? Math.round((sumAbs / differing) * 1000) / 1000 : 0,
    pixels: count,
    pixelsOver8: over8,
  };
}

module.exports = {
  INIT_SCRIPT,
  RAIL_CANVAS,
  SURFACE,
  boundary,
  canvasHash,
  canvasPng,
  decodePng,
  describePixels,
  diffPixels,
  dumpPanel,
  exportArtifact,
  exportSettings,
  footerButtonLabel,
  importSettings,
  listSelectOptions,
  openApp,
  pickPersistedState,
  readDownload,
  readPersisted,
  readScene,
  readTextInput,
  setSegmented,
  setSelect,
  setSlider,
  setSwitch,
  sha256,
  typeText,
  waitStill,
};
~~~~
<!-- END FILE -->

<!-- BEGIN FILE: compare/driver.cjs -->
~~~~js
#!/usr/bin/env node
// Drives the original aura-carousel build and the rebuilt one with the same
// steps in headless Chromium and writes what it measured.
//
//   node driver.cjs <original-url> <rebuilt-url> <out-dir> [stage,stage,...]
//
// Raw captures (canvas backing PNGs, export files) go to <out-dir>/raw; they
// are inputs of compare.cjs and are too large to commit.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const lib = require("./lib.cjs");

const [originalUrl, rebuiltUrl, outDir, stageFilter] = process.argv.slice(2);
if (!originalUrl || !rebuiltUrl || !outDir) {
  console.error("usage: node driver.cjs <original-url> <rebuilt-url> <out-dir> [stages]");
  process.exit(2);
}
const SIDES = { original: originalUrl, rebuilt: rebuiltUrl };
const wantedStages = stageFilter ? new Set(stageFilter.split(",")) : null;
const VIEWPORT = { height: 1300, width: 2560 };
const T = {
  amount: "dispersion.amount",
  aspect: "canvas.aspectRatio",
  background: "appearance.background",
  blur: "dispersion.blur",
  edgeWidth: "edgeZone.width",
  format: "export.image.format",
  height: "canvas.size.height",
  hue: "dispersion.hue",
  includeBackground: "export.includeBackground",
  includeText: "dispersion.includeText",
  infinity: "canvas.infinity",
  resolution: "export.image.resolution",
  spectrum: "dispersion.spectrum",
  warp: "edgeZone.warp",
  warpFace: "edgeZone.warpFace",
  warpSharpness: "edgeZone.warpSharpness",
  warpStyle: "edgeZone.warpStyle",
  warpWave: "edgeZone.warpWave",
  warpWaveBlur: "edgeZone.warpWaveBlur",
  warpWaveEnabled: "edgeZone.warpWaveEnabled",
  warpWaveKind: "edgeZone.warpWaveKind",
  warpWaveLength: "edgeZone.warpWaveLength",
  width: "canvas.size.width",
};

const rawDir = (side) => path.join(outDir, "raw", side);
function save(side, name, bytes) {
  fs.mkdirSync(rawDir(side), { recursive: true });
  fs.writeFileSync(path.join(rawDir(side), name), bytes);
  return { bytes: bytes.length, file: `raw/${side}/${name}`, sha256: lib.sha256(bytes) };
}

async function sceneShot(page) {
  // The product surface as the user sees it (DOM heading, buttons and the rail), page pixels.
  const rect = await page.locator(lib.SURFACE).boundingBox();
  const clip = {
    height: Math.min(Math.round(rect.height), VIEWPORT.height - Math.max(0, Math.round(rect.y))),
    width: Math.min(Math.round(rect.width), VIEWPORT.width - Math.max(0, Math.round(rect.x))),
    x: Math.max(0, Math.round(rect.x)),
    y: Math.max(0, Math.round(rect.y)),
  };
  return { clip, png: await page.screenshot({ clip }) };
}

async function capture(side, page, name, { withPage = true } = {}) {
  const stillHash = await lib.waitStill(page);
  const backing = save(side, `${name}.canvas.png`, await lib.canvasPng(page));
  const out = { canvasBacking: backing, canvasDataUrlSha256: stillHash, scene: await lib.readScene(page) };
  if (withPage) {
    const shot = await sceneShot(page);
    out.sceneScreenshot = { ...save(side, `${name}.scene.png`, shot.png), clip: shot.clip };
    out.pageScreenshot = save(side, `${name}.page.png`, await page.screenshot());
  }
  return out;
}

async function presentTargets(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-toolcraft-control-target]")].map((element) => element.getAttribute("data-toolcraft-control-target")),
  );
}

async function valuesOf(page) {
  const { key, value } = lib.pickPersistedState(await lib.readPersisted(page));
  const state = value?.state ?? value ?? {};
  return { canvas: state.canvas ?? null, key, raw: value, values: state.values ?? null, version: value?.version ?? null };
}

/** Waits until the carousel reports the position and the runtime has persisted it. */
async function waitForScroll(page, expected, { timeoutMs = 120_000 } = {}) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const attribute = Number(await page.locator(lib.SURFACE).getAttribute("data-scroll-left"));
    const persisted = (await valuesOf(page)).values?.["carousel.scroll"];
    if ((expected === undefined || Math.abs(attribute - expected) < 0.01) && typeof persisted === "number" && Math.abs(persisted - attribute) < 0.01) {
      return { attribute, persisted };
    }
    await page.waitForTimeout(300);
  }
  throw new Error(`The carousel did not settle${expected === undefined ? "" : ` at ${expected}`} with a persisted position.`);
}

/** Polls the reported carousel position until it has not changed for a second and a half. */
async function waitScrollStable(page, { timeoutMs = 120_000 } = {}) {
  const started = Date.now();
  let previous = null;
  let since = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await page.locator(lib.SURFACE).getAttribute("data-scroll-left");
    if (value !== previous) { previous = value; since = Date.now(); }
    else if (Date.now() - since >= 1500) return value;
    await page.waitForTimeout(150);
  }
  throw new Error("The carousel position did not become stable.");
}

/** After motion the last drawn frame keeps a sub-pixel velocity streak; a reload redraws the same position at rest. */
async function reloadAtRest(page) {
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(`${lib.SURFACE}[data-rail-renderer="webgl"]`, { timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
  return lib.waitStill(page);
}

const stages = {
  async defaults(side, browser, url) {
    const { consoleErrors, context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    const out = { title: await page.title() };
    out.capture = await capture(side, page, "defaults");
    out.panel = await lib.dumpPanel(page);
    out.footerLabel = await lib.footerButtonLabel(page);
    out.selectOptions = {};
    for (const target of [T.format, T.resolution, T.aspect, "canvas.workspaceBackground"]) {
      if (await lib.boundary(page, target).count()) out.selectOptions[target] = await lib.listSelectOptions(page, target);
    }
    await page.waitForTimeout(1500);
    out.persisted = await valuesOf(page);
    out.localStorageKeys = await page.evaluate(() => Object.keys(localStorage));
    // A second load must give the same pixels (determinism of the still frame).
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector(`${lib.SURFACE}[data-rail-renderer="webgl"]`);
    out.reloadCanvasDataUrlSha256 = await lib.waitStill(page);
    out.consoleErrors = consoleErrors;
    await context.close();
    return out;
  },

  async states(side, browser, url) {
    const out = {};
    const recipes = {
      prism: async (page) => {
        await lib.setSegmented(page, T.warpStyle, "Prism");
        await lib.setSlider(page, T.warp, 40);
        await lib.setSlider(page, T.warpFace, 60);
      },
      "wide-zone": async (page) => {
        await lib.setSlider(page, T.edgeWidth, 30);
        await lib.setSlider(page, T.amount, 150);
        await lib.setSlider(page, T.blur, 12);
        await lib.setSlider(page, T.hue, 180);
        await lib.setSlider(page, T.spectrum, 1);
      },
      "clean-text-no-wave": async (page) => {
        await lib.setSwitch(page, T.includeText, false);
        await lib.setSwitch(page, T.warpWaveEnabled, false);
      },
      "next-two-cards": async (page) => {
        const next = page.getByRole("button", { name: "Next slide" });
        await next.click();
        await waitForScroll(page, (1856 + 464) % 2320);
        await next.click();
        await waitForScroll(page, (1856 + 928) % 2320);
        await reloadAtRest(page);
      },
    };
    for (const [name, apply] of Object.entries(recipes)) {
      const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
      await lib.waitStill(page);
      await apply(page);
      out[name] = await capture(side, page, `state-${name}`);
      await page.waitForTimeout(1200);
      out[name].persistedValues = (await valuesOf(page)).values;
      await context.close();
    }
    return out;
  },

  async infinity(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const out = { before: await lib.readScene(page), targetsBefore: await presentTargets(page) };
    await lib.setSwitch(page, T.infinity, true);
    await page.waitForTimeout(800);
    out.on = await capture(side, page, "infinity-on");
    out.targetsOn = await presentTargets(page);
    await lib.setSelect(page, T.resolution, "2K");
    const exported = await lib.exportArtifact(page);
    out.exportPng2k = { ...save(side, "infinity-export-2k.png", exported.bytes), elapsedMs: exported.elapsedMs, mimeType: exported.mimeType, name: exported.name };
    await page.waitForTimeout(1200);
    out.persistedCanvasOn = (await valuesOf(page)).canvas;
    // Background off while Infinity is on: older toolkits force finite mode.
    await lib.setSwitch(page, T.includeBackground, false);
    await page.waitForTimeout(800);
    out.backgroundOffWhileOn = {
      backgroundChecked: await lib.boundary(page, T.includeBackground).locator('[role="switch"]').getAttribute("aria-checked"),
      infinityChecked: await lib.boundary(page, T.infinity).locator('[role="switch"]').getAttribute("aria-checked"),
      infinityDisabled: await lib.boundary(page, T.infinity).locator('[role="switch"]').getAttribute("aria-disabled"),
      scene: await lib.readScene(page),
      targets: await presentTargets(page),
    };
    await lib.setSwitch(page, T.includeBackground, true);
    await page.waitForTimeout(500);
    out.backgroundOnAgain = {
      infinityChecked: await lib.boundary(page, T.infinity).locator('[role="switch"]').getAttribute("aria-checked"),
      scene: await lib.readScene(page),
    };
    if ((await lib.boundary(page, T.infinity).locator('[role="switch"]').getAttribute("aria-checked")) === "true") {
      await lib.setSwitch(page, T.infinity, false);
    }
    await page.waitForTimeout(800);
    out.offAgain = { canvasDataUrlSha256: await lib.waitStill(page), scene: await lib.readScene(page), targets: await presentTargets(page) };
    await context.close();
    return out;
  },

  async backgroundOff(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    await lib.setSwitch(page, T.includeBackground, false);
    await page.waitForTimeout(600);
    const out = { off: await capture(side, page, "background-off"), targetsOff: await presentTargets(page) };
    await lib.setSelect(page, T.resolution, "2K");
    const png = await lib.exportArtifact(page);
    out.exportPng2k = { ...save(side, "background-off-export-2k.png", png.bytes), mimeType: png.mimeType, name: png.name };
    await lib.setSelect(page, T.format, "JPG");
    const jpg = await lib.exportArtifact(page);
    out.exportJpg2k = { ...save(side, "background-off-export-2k.jpg", jpg.bytes), mimeType: jpg.mimeType, name: jpg.name };
    await context.close();
    return out;
  },

  async exports(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const out = { labels: {} };
    out.labels.atDefaults = await lib.footerButtonLabel(page);
    // Default resolution is 4K.
    const png4k = await lib.exportArtifact(page);
    out.png4k = { ...save(side, "export-4k.png", png4k.bytes), elapsedMs: png4k.elapsedMs, mimeType: png4k.mimeType, name: png4k.name };
    await lib.setSelect(page, T.resolution, "2K");
    const png2k = await lib.exportArtifact(page);
    out.png2k = { ...save(side, "export-2k.png", png2k.bytes), elapsedMs: png2k.elapsedMs, mimeType: png2k.mimeType, name: png2k.name };
    await lib.setSelect(page, T.format, "JPG");
    out.labels.afterJpg = await lib.footerButtonLabel(page);
    const jpg2k = await lib.exportArtifact(page);
    out.jpg2k = { ...save(side, "export-2k.jpg", jpg2k.bytes), elapsedMs: jpg2k.elapsedMs, mimeType: jpg2k.mimeType, name: jpg2k.name };
    await lib.setSelect(page, T.format, "PNG");
    out.labels.afterPngAgain = await lib.footerButtonLabel(page);
    // The live preview must be untouched by exporting.
    out.canvasAfterExports = await lib.waitStill(page);
    await context.close();
    return out;
  },

  async settings(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const out = {};
    const defaults = await lib.exportSettings(page);
    out.defaultsFile = { ...save(side, "settings-defaults.json", Buffer.from(defaults.text)), name: defaults.name, mimeType: defaults.mimeType };
    // A recognisable recipe, including the carousel position (a value that is not a control).
    await lib.setSlider(page, T.edgeWidth, 20);
    await lib.setSegmented(page, T.warpStyle, "Prism");
    await page.getByRole("button", { name: "Next slide" }).click();
    out.recipeSettled = await waitForScroll(page, (1856 + 464) % 2320);
    out.recipeScroll = await page.locator(lib.SURFACE).getAttribute("data-scroll-left");
    const recipe = await lib.exportSettings(page);
    out.recipeFile = { ...save(side, "settings-recipe.json", Buffer.from(recipe.text)), name: recipe.name };
    out.persistedBeforeReset = (await valuesOf(page)).values;
    // The recipe drawn at rest: same workspace after a reload.
    out.recipeCanvas = await reloadAtRest(page);
    out.recipeScrollAfterReload = await page.locator(lib.SURFACE).getAttribute("data-scroll-left");
    // Panel-header Reset: what happens to controls and to the carousel position.
    const resetButton = page.locator('[data-slot="properties-panel-header"] button[aria-label*="eset"]').first();
    out.resetButtonLabel = (await resetButton.count()) ? await resetButton.getAttribute("aria-label") : null;
    if (out.resetButtonLabel) {
      await resetButton.click();
      await page.waitForTimeout(1500);
      out.afterReset = {
        edgeWidth: await lib.boundary(page, T.edgeWidth).locator('input[type="range"]').getAttribute("aria-valuenow"),
        persistedValues: (await valuesOf(page)).values,
        scrollAttribute: await page.locator(lib.SURFACE).getAttribute("data-scroll-left"),
        warpStyle: await page.locator(lib.SURFACE).getAttribute("data-edge-warp-style"),
      };
    }
    await context.close();

    // Own file back into a fresh workspace.
    const second = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(second.page);
    const result = await lib.importSettings(second.page, recipe.text, recipe.name);
    await second.page.waitForTimeout(1500);
    out.importOwnRecipe = {
      ...result,
      canvasEqualsRecipeBeforeReload: (await lib.waitStill(second.page)) === out.recipeCanvas,
      edgeWidth: await lib.boundary(second.page, T.edgeWidth).locator('input[type="range"]').getAttribute("aria-valuenow"),
      persistedValues: (await valuesOf(second.page)).values,
      scrollAttribute: await second.page.locator(lib.SURFACE).getAttribute("data-scroll-left"),
      warpStyle: await second.page.locator(lib.SURFACE).getAttribute("data-edge-warp-style"),
    };
    // The position travels in the file; the renderer reads it only when it mounts.
    await second.page.reload({ waitUntil: "networkidle" });
    await second.page.waitForSelector(`${lib.SURFACE}[data-rail-renderer="webgl"]`);
    out.importOwnRecipe.afterReload = {
      canvasEqualsRecipe: (await lib.waitStill(second.page)) === out.recipeCanvas,
      scrollAttribute: await second.page.locator(lib.SURFACE).getAttribute("data-scroll-left"),
    };
    await second.context.close();
    return out;
  },

  async interaction(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const surface = page.locator(lib.SURFACE);
    const out = { initialScroll: await surface.getAttribute("data-scroll-left") };
    const rail = await page.locator("[data-carousel-base]").boundingBox();
    const startX = Math.round(rail.x + rail.width / 2);
    const y = Math.round(rail.y + rail.height / 2);
    await page.mouse.move(startX, y);
    await page.mouse.down();
    await page.mouse.move(startX - 300, y, { steps: 12 });
    out.scrollWhileHeld = await surface.getAttribute("data-scroll-left");
    out.worldWhileHeld = (await lib.readScene(page)).world;
    await page.mouse.up();
    await page.waitForTimeout(1500);
    out.scrollAfterRelease = await surface.getAttribute("data-scroll-left");
    out.worldAfterDrag = (await lib.readScene(page)).world;
    out.settledAfterDrag = await waitForScroll(page, undefined);
    out.persistedScrollAfterDrag = out.settledAfterDrag.persisted;
    await reloadAtRest(page);
    out.scrollAfterReload = await surface.getAttribute("data-scroll-left");
    out.dragCapture = await capture(side, page, "after-drag", { withPage: false });
    // Arrow button: one card pitch forward from a free position.
    await page.getByRole("button", { name: "Next slide" }).click();
    out.scrollAfterNext = await waitScrollStable(page);
    await page.getByRole("button", { name: "Previous slide" }).click();
    out.scrollAfterPrevious = await waitScrollStable(page);
    // Horizontal wheel over the rail, then the idle snap.
    await page.mouse.move(startX, y);
    await page.mouse.wheel(120, 0);
    await page.waitForTimeout(150);
    out.scrollDuringWheel = await surface.getAttribute("data-scroll-left");
    out.scrollAfterWheelSettle = await waitScrollStable(page);
    // Keyboard on the focused rail.
    await page.locator("[data-carousel-base]").focus();
    await page.keyboard.press("ArrowRight");
    out.scrollAfterArrowRight = await waitScrollStable(page);
    out.persistedScrollAtEnd = (await waitForScroll(page, undefined)).persisted;
    await context.close();
    return out;
  },

  async canvasSize(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const read = async () => ({
      aspect: await lib.boundary(page, T.aspect).locator('[data-slot="select-value"]').innerText(),
      height: await lib.readTextInput(page, T.height),
      ratioInputs: await lib.boundary(page, T.aspect).locator('input[data-slot="input"]').evaluateAll((inputs) => inputs.map((input) => ({ label: input.getAttribute("aria-label"), value: input.value }))),
      surfaceRect: (await lib.readScene(page)).surfaceRect,
      width: await lib.readTextInput(page, T.width),
    });
    const out = { before: await read() };
    await lib.typeText(page, T.width, 1280);
    out.afterWidth1280 = await read();
    out.afterWidth1280.capture = await capture(side, page, "canvas-width-1280", { withPage: false });
    await page.waitForTimeout(1200);
    out.afterWidth1280.persistedCanvas = (await valuesOf(page)).canvas;
    await lib.typeText(page, T.height, 800);
    out.afterHeight800 = await read();
    await page.waitForTimeout(1200);
    out.afterHeight800.persistedCanvas = (await valuesOf(page)).canvas;
    await lib.setSelect(page, T.aspect, "16:9");
    await page.waitForTimeout(500);
    out.afterPreset169 = await read();
    await context.close();
    return out;
  },

  async pan(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const world = async () => (await lib.readScene(page)).world;
    const out = { before: await world() };
    // Empty workspace left of the artboard (the artboard is 1920 wide, centred in 2560).
    const from = { x: 150, y: 650 };
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 90, from.y + 55, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    out.afterPlainDrag = await world();
    await page.keyboard.down("Space");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 90, from.y + 55, { steps: 6 });
    await page.mouse.up();
    await page.keyboard.up("Space");
    await page.waitForTimeout(400);
    out.afterSpaceDrag = await world();
    // Wheel over empty workspace.
    await page.mouse.move(from.x, from.y);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(400);
    out.afterWheel = await world();
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -240);
    await page.keyboard.up("Control");
    await page.waitForTimeout(400);
    out.afterCtrlWheel = await world();
    out.toolbar = await page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="toolcraft-runtime-app"] button')]
        .filter((button) => !button.closest("section") && !button.closest('[data-slot="properties-panel-header"]') && !button.closest("[data-dispersion-carousel]") && !button.closest("[data-toolcraft-control-target]"))
        .map((button) => button.getAttribute("aria-label") ?? button.textContent.trim()),
    );
    await context.close();
    return out;
  },

  async conditions(side, browser, url) {
    const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
    await lib.waitStill(page);
    const has = async (targets) => {
      const present = new Set(await presentTargets(page));
      return Object.fromEntries(targets.map((target) => [target, present.has(target)]));
    };
    const wave = [T.warpWaveKind, T.warpWave, T.warpWaveLength, T.warpWaveBlur];
    const prism = [T.warpFace, T.warpSharpness];
    const sizing = [T.aspect, T.width, T.height];
    const out = { atDefaults: await has([...wave, ...prism, ...sizing, T.background, "canvas.workspaceBackground", "canvas.renderScale"]) };
    await lib.setSwitch(page, T.warpWaveEnabled, false);
    out.waveOff = await has(wave);
    await lib.setSwitch(page, T.warpWaveEnabled, true);
    out.waveOnAgain = await has(wave);
    await lib.setSegmented(page, T.warpStyle, "Prism");
    out.prism = await has(prism);
    await lib.setSegmented(page, T.warpStyle, "Stretch");
    out.stretchAgain = await has(prism);
    await lib.setSwitch(page, T.includeBackground, false);
    out.backgroundOff = await has([T.background, "canvas.workspaceBackground", T.infinity]);
    out.backgroundOffInfinityState = {
      ariaDisabled: await lib.boundary(page, T.infinity).locator('[role="switch"]').getAttribute("aria-disabled"),
      dataDisabled: await lib.boundary(page, T.infinity).locator('[role="switch"]').getAttribute("data-disabled"),
    };
    await lib.setSwitch(page, T.includeBackground, true);
    await lib.setSwitch(page, T.infinity, true);
    out.infinityOn = await has([...sizing, "canvas.renderScale", T.background, "canvas.workspaceBackground"]);
    await context.close();
    return out;
  },
};

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const version = browser.version();
  for (const [side, url] of Object.entries(SIDES)) {
    const file = path.join(outDir, `${side}.json`);
    const result = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { stages: {} };
    result.browser = `Chromium ${version} (headless)`;
    result.url = url;
    result.viewport = VIEWPORT;
    for (const [name, run] of Object.entries(stages)) {
      if (wantedStages && !wantedStages.has(name)) continue;
      const started = Date.now();
      try {
        result.stages[name] = await run(side, browser, url);
        console.log(`${side} ${name}: ok in ${((Date.now() - started) / 1000).toFixed(1)}s`);
      } catch (error) {
        result.stages[name] = { error: String(error.stack ?? error).slice(0, 2000) };
        console.log(`${side} ${name}: FAILED ${String(error).slice(0, 400)}`);
      }
      fs.writeFileSync(file, `${JSON.stringify(result, null, 1)}\n`);
    }
  }
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
~~~~
<!-- END FILE -->

<!-- BEGIN FILE: compare/cross.cjs -->
~~~~js
#!/usr/bin/env node
// Second pass of the comparison: steps that need files produced by BOTH sides.
//
//   node cross.cjs <original-url> <rebuilt-url> <out-dir>
//
// 1. Settings import across the two builds (each side is handed the other
//    side's exported settings file).
// 2. Hand-made settings files that isolate what each parser refuses.
// 3. Panel pictures at 2x in a tall viewport, so that the whole panel fits.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const lib = require("./lib.cjs");

const [originalUrl, rebuiltUrl, outDir] = process.argv.slice(2);
const SIDES = { original: originalUrl, rebuilt: rebuiltUrl };
const VIEWPORT = { height: 1300, width: 2560 };
const other = (side) => (side === "original" ? "rebuilt" : "original");
const readRaw = (side, name) => fs.readFileSync(path.join(outDir, "raw", side, name), "utf8");

async function observe(page) {
  const persisted = lib.pickPersistedState(await lib.readPersisted(page));
  const state = persisted.value?.state ?? persisted.value ?? {};
  return {
    edgeWidth: await lib.boundary(page, "edgeZone.width").locator('input[type="range"]').getAttribute("aria-valuenow"),
    persistedScroll: state.values?.["carousel.scroll"] ?? null,
    scrollAttribute: await page.locator(lib.SURFACE).getAttribute("data-scroll-left"),
    warpStyle: await page.locator(lib.SURFACE).getAttribute("data-edge-warp-style"),
  };
}

async function tryImport(browser, url, text, fileName) {
  const { context, page } = await lib.openApp(browser, url, { viewport: VIEWPORT });
  await lib.waitStill(page);
  const before = await observe(page);
  const result = await lib.importSettings(page, text, fileName);
  await page.waitForTimeout(1500);
  const after = await observe(page);
  await context.close();
  return { ...result, after, before, changedAnything: JSON.stringify(before) !== JSON.stringify(after) };
}

(async () => {
  const browser = await chromium.launch();
  const out = { crossImport: {}, handMade: {}, panelPictures: {} };

  for (const [side, url] of Object.entries(SIDES)) {
    const foreign = readRaw(other(side), "settings-recipe.json");
    out.crossImport[`${other(side)}-file-into-${side}`] = await tryImport(browser, url, foreign, "aura-carousel-settings.json");
    console.log(`cross import into ${side}: done`);
  }

  // What exactly does each parser object to? Start from each side's OWN valid
  // recipe file and change one thing at a time.
  for (const [side, url] of Object.entries(SIDES)) {
    const own = JSON.parse(readRaw(side, "settings-recipe.json"));
    const foreign = JSON.parse(readRaw(other(side), "settings-recipe.json"));
    const variants = {
      "own-file-unchanged": own,
      "own-file-with-foreign-appId": { ...own, appId: foreign.appId },
      "own-file-with-foreign-version": { ...own, version: foreign.version },
      "foreign-file-with-own-appId": { ...foreign, appId: own.appId },
      "foreign-file-with-own-appId-and-version": { ...foreign, appId: own.appId, version: own.version },
      "own-file-without-carousel-scroll": { ...own, values: Object.fromEntries(Object.entries(own.values ?? {}).filter(([key]) => key !== "carousel.scroll")) },
      "own-file-with-unknown-value": { ...own, values: { ...(own.values ?? {}), "not.a.target": 1 } },
    };
    out.handMade[side] = {};
    for (const [name, payload] of Object.entries(variants)) {
      const result = await tryImport(browser, url, JSON.stringify(payload, null, 2), `${name}.json`);
      out.handMade[side][name] = { accepted: result.accepted, after: result.after, alerts: result.alerts, changedAnything: result.changedAnything };
      console.log(`hand-made ${side} ${name}: accepted=${result.accepted} changed=${result.changedAnything}`);
    }
  }

  // Panel pictures: 2x, tall viewport, panel element only.
  for (const [side, url] of Object.entries(SIDES)) {
    const { context, page } = await lib.openApp(browser, url, { deviceScaleFactor: 2, viewport: { height: 2700, width: 1400 } });
    await page.waitForTimeout(1500);
    const panel = page.locator('[data-slot="toolcraft-runtime-panel-host"][data-panel-id="controls"]');
    const box = await panel.boundingBox();
    const png = await panel.screenshot();
    fs.mkdirSync(path.join(outDir, "raw", side), { recursive: true });
    fs.writeFileSync(path.join(outDir, "raw", side, "panel-2x.png"), png);
    // Prism reveals the two conditional sliders; capture that variant too.
    await lib.setSegmented(page, "edgeZone.warpStyle", "Prism");
    await page.waitForTimeout(600);
    fs.writeFileSync(path.join(outDir, "raw", side, "panel-prism-2x.png"), await panel.screenshot());
    out.panelPictures[side] = { box, scrollable: await page.evaluate(() => { const content = document.querySelector('[data-slot="toolcraft-panel-content"]'); return content ? { clientHeight: content.clientHeight, scrollHeight: content.scrollHeight } : null; }) };
    await context.close();
    console.log(`panel pictures ${side}: done`);
  }

  await browser.close();
  fs.writeFileSync(path.join(outDir, "cross.json"), `${JSON.stringify(out, null, 1)}\n`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
~~~~
<!-- END FILE -->

<!-- BEGIN FILE: compare/compare.cjs -->
~~~~js
#!/usr/bin/env node
// Turns the two sets of observations into the committed comparison:
// exact pixel diffs, the panel diff, the settings files and side-by-side pictures.
//
//   node compare.cjs <driver-out-dir> <compare-dir>
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const lib = require("./lib.cjs");

const [outDir, compareDir] = process.argv.slice(2);
if (!outDir || !compareDir) {
  console.error("usage: node compare.cjs <driver-out-dir> <compare-dir>");
  process.exit(2);
}
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const original = readJson(path.join(outDir, "original.json"));
const rebuilt = readJson(path.join(outDir, "rebuilt.json"));
const cross = fs.existsSync(path.join(outDir, "cross.json")) ? readJson(path.join(outDir, "cross.json")) : null;
const raw = (file) => fs.readFileSync(path.join(outDir, file));
const exists = (file) => typeof file === "string" && fs.existsSync(path.join(outDir, file));

function pngDiff(leftFile, rightFile) {
  if (!exists(leftFile) || !exists(rightFile)) return { comparable: false, reason: "missing capture" };
  const leftBytes = raw(leftFile);
  const rightBytes = raw(rightFile);
  const fileIdentical = leftBytes.equals(rightBytes);
  const left = lib.decodePng(leftBytes);
  const right = lib.decodePng(rightBytes);
  return {
    fileBytesIdentical: fileIdentical,
    original: lib.describePixels(left),
    rebuilt: lib.describePixels(right),
    ...lib.diffPixels(left, right),
  };
}

// ---------------------------------------------------------------- panel diff
const NOISE_KEYS = new Set(["id"]);
function flattenSchema(schema) {
  const controls = new Map();
  const sections = [];
  for (const [index, section] of schema.sections.entries()) {
    sections.push({
      actionGroup: section.actionGroup ?? null,
      controlIds: Object.keys(section.controls),
      id: section.id,
      index,
      layoutGroups: section.layoutGroups ?? null,
      targets: Object.values(section.controls).map((control) => control.target),
      title: section.title ?? null,
    });
    for (const [controlId, control] of Object.entries(section.controls)) {
      controls.set(control.target, { ...control, controlId, sectionId: section.id, sectionTitle: section.title ?? null });
    }
  }
  return { controls, sections };
}
function describeCondition(applicability) {
  if (!applicability || applicability.mode === "always") return "always";
  return (applicability.all ?? [])
    .map((predicate) => {
      const [operator] = Object.keys(predicate).filter((key) => key !== "target");
      return `${predicate.target} ${operator} ${JSON.stringify(predicate[operator])}`;
    })
    .join(" AND ");
}
function controlRow(control) {
  if (!control) return null;
  return {
    actions: control.actions?.map((action) => ({ icon: action.icon ?? null, label: action.label ?? null, role: action.role ?? null, value: action.value ?? null })) ?? undefined,
    condition: describeCondition(control.applicability),
    controlId: control.controlId,
    default: control.defaultValue,
    description: control.description ?? null,
    label: control.label ?? null,
    max: control.max,
    min: control.min,
    options: control.options?.map((option) => `${option.label}=${JSON.stringify(option.value)}`) ?? undefined,
    section: `${control.sectionId} (${control.sectionTitle ?? "no title"})`,
    step: control.step,
    type: control.type,
    unit: control.unit ?? undefined,
  };
}
function diffSchemas(leftSchema, rightSchema) {
  const left = flattenSchema(leftSchema);
  const right = flattenSchema(rightSchema);
  const targets = [...new Set([...left.controls.keys(), ...right.controls.keys()])];
  const rows = [];
  for (const target of targets) {
    const a = left.controls.get(target);
    const b = right.controls.get(target);
    const differences = [];
    if (a && b) {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
      for (const key of keys) {
        if (NOISE_KEYS.has(key)) continue;
        if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) differences.push({ field: key, original: a[key] ?? null, rebuilt: b[key] ?? null });
      }
    }
    rows.push({
      differences,
      original: controlRow(a),
      presence: a && b ? "both" : a ? "original-only" : "rebuilt-only",
      rebuilt: controlRow(b),
      target,
    });
  }
  return {
    controls: rows,
    sections: { original: left.sections, rebuilt: right.sections },
    summary: {
      identicalControls: rows.filter((row) => row.presence === "both" && row.differences.length === 0).length,
      onlyInOriginal: rows.filter((row) => row.presence === "original-only").map((row) => row.target),
      onlyInRebuilt: rows.filter((row) => row.presence === "rebuilt-only").map((row) => row.target),
      totalTargets: rows.length,
      withDifferences: rows.filter((row) => row.presence === "both" && row.differences.length > 0).map((row) => ({ fields: row.differences.map((difference) => difference.field), target: row.target })),
    },
  };
}
function diffRenderedPanels(leftPanel, rightPanel) {
  const index = (panel) => {
    const map = new Map();
    for (const section of panel.sections) for (const control of section.controls) map.set(control.target, { ...control, sectionId: section.id, sectionTitle: section.title });
    return map;
  };
  const a = index(leftPanel);
  const b = index(rightPanel);
  const out = [];
  for (const target of new Set([...a.keys(), ...b.keys()])) {
    const left = a.get(target);
    const right = b.get(target);
    if (!left || !right) { out.push({ presence: left ? "original-only" : "rebuilt-only", rendered: left ?? right, target }); continue; }
    const differences = [];
    for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
      if (JSON.stringify(left[key]) !== JSON.stringify(right[key])) differences.push({ field: key, original: left[key] ?? null, rebuilt: right[key] ?? null });
    }
    if (differences.length > 0) out.push({ differences, presence: "both", target });
  }
  return {
    controlDifferences: out,
    sectionOrder: {
      original: leftPanel.sections.map((section) => ({ collapseButton: section.collapseButton, controls: section.controls.map((control) => control.target), hasHeader: section.hasHeader, id: section.id, resetButton: section.resetButton, rows: section.rows, title: section.title })),
      rebuilt: rightPanel.sections.map((section) => ({ collapseButton: section.collapseButton, controls: section.controls.map((control) => control.target), hasHeader: section.hasHeader, id: section.id, resetButton: section.resetButton, rows: section.rows, title: section.title })),
    },
  };
}

// ------------------------------------------------------------ helper page
async function withHelperPage(run) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<!doctype html><html><body></body></html>");
  try { return await run(page); } finally { await browser.close(); }
}
const toB64 = (bytes) => bytes.toString("base64");

/** Decodes any browser-readable image and returns exact canvas pixels statistics for both sides. */
async function browserImageDiff(page, leftBytes, leftType, rightBytes, rightType) {
  return page.evaluate(async ([a, aType, b, bType]) => {
    const decode = async (base64, type) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type }), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(bitmap, 0, 0);
      return { data: context.getImageData(0, 0, bitmap.width, bitmap.height).data, height: bitmap.height, width: bitmap.width };
    };
    const left = await decode(a, aType);
    const right = await decode(b, bType);
    const describe = (image) => {
      let sum = [0, 0, 0, 0];
      let transparent = 0;
      for (let i = 0; i < image.data.length; i += 4) {
        sum[0] += image.data[i]; sum[1] += image.data[i + 1]; sum[2] += image.data[i + 2]; sum[3] += image.data[i + 3];
        if (image.data[i + 3] === 0) transparent += 1;
      }
      const count = image.width * image.height;
      return { height: image.height, meanRgba: sum.map((value) => Math.round((value / count) * 1000) / 1000), transparentPixels: transparent, width: image.width };
    };
    const out = { original: describe(left), rebuilt: describe(right) };
    if (left.width !== right.width || left.height !== right.height) return { ...out, comparable: false };
    let differing = 0;
    let max = 0;
    let over8 = 0;
    for (let i = 0; i < left.data.length; i += 4) {
      const d = Math.max(Math.abs(left.data[i] - right.data[i]), Math.abs(left.data[i + 1] - right.data[i + 1]), Math.abs(left.data[i + 2] - right.data[i + 2]), Math.abs(left.data[i + 3] - right.data[i + 3]));
      if (d) { differing += 1; if (d > max) max = d; if (d > 8) over8 += 1; }
    }
    return { ...out, comparable: true, differingPixels: differing, identical: differing === 0, maxChannelDifference: max, pixels: left.width * left.height, pixelsOver8: over8 };
  }, [toB64(leftBytes), leftType, toB64(rightBytes), rightType]);
}

/** Two images side by side with captions, as JPEG bytes. */
async function sideBySide(page, items, { columnWidth = 1500, quality = 0.84, checker = false, maxHeight = 4000 } = {}) {
  const dataUrl = await page.evaluate(async ([entries, width, jpegQuality, drawChecker, heightLimit]) => {
    const decoded = [];
    for (const entry of entries) {
      const bytes = Uint8Array.from(atob(entry.base64), (char) => char.charCodeAt(0));
      decoded.push({ bitmap: await createImageBitmap(new Blob([bytes], { type: entry.type })), caption: entry.caption });
    }
    const gap = 24;
    const captionHeight = 44;
    const scale = Math.min(...decoded.map(({ bitmap }) => Math.min(width / bitmap.width, heightLimit / bitmap.height, 1)));
    const cells = decoded.map(({ bitmap }) => ({ height: Math.round(bitmap.height * scale), width: Math.round(bitmap.width * scale) }));
    const cellWidth = Math.max(...cells.map((cell) => cell.width));
    const cellHeight = Math.max(...cells.map((cell) => cell.height));
    const canvas = document.createElement("canvas");
    canvas.width = cellWidth * decoded.length + gap * (decoded.length + 1);
    canvas.height = cellHeight + captionHeight + gap * 2;
    const context = canvas.getContext("2d");
    context.fillStyle = "#1c1c1e";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = "600 22px system-ui, sans-serif";
    context.textBaseline = "middle";
    decoded.forEach(({ bitmap, caption }, index) => {
      const x = gap + index * (cellWidth + gap);
      context.fillStyle = "#f5f5f7";
      context.fillText(caption, x, gap + captionHeight / 2 - 4);
      const y = gap + captionHeight;
      if (drawChecker) {
        const size = 16;
        for (let cy = 0; cy < cells[index].height; cy += size) {
          for (let cx = 0; cx < cells[index].width; cx += size) {
            context.fillStyle = ((cx / size + cy / size) & 1) === 0 ? "#d0d0d4" : "#f4f4f6";
            context.fillRect(x + cx, y + cy, Math.min(size, cells[index].width - cx), Math.min(size, cells[index].height - cy));
          }
        }
      }
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, x, y, cells[index].width, cells[index].height);
    });
    return canvas.toDataURL("image/jpeg", jpegQuality);
  }, [items.map((item) => ({ base64: toB64(item.bytes), caption: item.caption, type: item.type ?? "image/png" })), columnWidth, quality, checker, maxHeight]);
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
}

(async () => {
  fs.mkdirSync(compareDir, { recursive: true });
  for (const folder of ["observations", "panel", "settings", "pictures"]) fs.mkdirSync(path.join(compareDir, folder), { recursive: true });
  const o = original.stages;
  const r = rebuilt.stages;
  const comparison = { generatedBy: "compare.cjs", sides: { original: { browser: original.browser, url: original.url, viewport: original.viewport }, rebuilt: { browser: rebuilt.browser, url: rebuilt.url, viewport: rebuilt.viewport } } };

  // 1. scene pixels (canvas backing) -------------------------------------
  const scenes = {};
  const sceneCaptures = [
    ["defaults", o.defaults?.capture, r.defaults?.capture],
    ...["prism", "wide-zone", "clean-text-no-wave", "next-two-cards"].map((name) => [`state: ${name}`, o.states?.[name], r.states?.[name]]),
    ["infinity on", o.infinity?.on, r.infinity?.on],
    ["background off", o.backgroundOff?.off, r.backgroundOff?.off],
    ["after a 300px mouse drag", o.interaction?.dragCapture, r.interaction?.dragCapture],
    ["canvas width typed 1280", o.canvasSize?.afterWidth1280?.capture, r.canvasSize?.afterWidth1280?.capture],
  ];
  for (const [name, left, right] of sceneCaptures) {
    if (!left?.canvasBacking || !right?.canvasBacking) { scenes[name] = { comparable: false, reason: "capture missing on one side" }; continue; }
    scenes[name] = {
      canvasBacking: pngDiff(left.canvasBacking.file, right.canvasBacking.file),
      pagePixelsOfScene: left.sceneScreenshot && right.sceneScreenshot ? pngDiff(left.sceneScreenshot.file, right.sceneScreenshot.file) : undefined,
      sceneGeometry: {
        original: { backing: left.scene.canvasBacking, mode: left.scene.canvasMode, rect: left.scene.surfaceRect, scroll: left.scene.surfaceData["data-scroll-left"] },
        rebuilt: { backing: right.scene.canvasBacking, mode: right.scene.canvasMode, rect: right.scene.surfaceRect, scroll: right.scene.surfaceData["data-scroll-left"] },
      },
    };
    const backing = scenes[name].canvasBacking;
    console.log(`scene ${name}: backing ${backing.comparable ? (backing.identical ? "IDENTICAL" : `differs in ${backing.differingPixels} px, max ${backing.maxChannelDifference}`) : "not comparable"}; page ${scenes[name].pagePixelsOfScene ? (scenes[name].pagePixelsOfScene.identical ? "IDENTICAL" : `differs in ${scenes[name].pagePixelsOfScene.differingPixels} px, max ${scenes[name].pagePixelsOfScene.maxChannelDifference}`) : "-"}`);
  }
  comparison.scenes = scenes;

  // 2. panel ------------------------------------------------------------
  const schemaFiles = { original: path.join(outDir, "schema", "original.json"), rebuilt: path.join(outDir, "schema", "rebuilt.json") };
  if (fs.existsSync(schemaFiles.original) && fs.existsSync(schemaFiles.rebuilt)) {
    const leftSchema = readJson(schemaFiles.original);
    const rightSchema = readJson(schemaFiles.rebuilt);
    fs.writeFileSync(path.join(compareDir, "panel", "original-resolved-schema.json"), `${JSON.stringify(leftSchema, null, 1)}\n`);
    fs.writeFileSync(path.join(compareDir, "panel", "rebuilt-resolved-schema.json"), `${JSON.stringify(rightSchema, null, 1)}\n`);
    const schemaDiff = diffSchemas(leftSchema, rightSchema);
    schemaDiff.identity = { original: leftSchema.identity, rebuilt: rightSchema.identity };
    schemaDiff.persistence = { original: leftSchema.persistence, rebuilt: rightSchema.persistence };
    schemaDiff.settingsTransfer = { original: leftSchema.settingsTransfer, rebuilt: rightSchema.settingsTransfer };
    schemaDiff.canvas = { original: leftSchema.canvas, rebuilt: rightSchema.canvas };
    schemaDiff.modulePlan = { original: leftSchema.modulePlan, rebuilt: rightSchema.modulePlan };
    fs.writeFileSync(path.join(compareDir, "panel", "resolved-schema-diff.json"), `${JSON.stringify(schemaDiff, null, 1)}\n`);
    comparison.panel = { resolvedSchema: schemaDiff.summary };
  }
  if (o.defaults?.panel && r.defaults?.panel) {
    const rendered = diffRenderedPanels(o.defaults.panel, r.defaults.panel);
    rendered.selectOptions = { original: o.defaults.selectOptions, rebuilt: r.defaults.selectOptions };
    rendered.panelHeader = { original: o.defaults.panel.panelHeader, rebuilt: r.defaults.panel.panelHeader };
    rendered.toolbar = { original: o.defaults.panel.toolbarButtons, rebuilt: r.defaults.panel.toolbarButtons };
    rendered.footerLabel = { original: o.defaults.footerLabel, rebuilt: r.defaults.footerLabel };
    fs.writeFileSync(path.join(compareDir, "panel", "rendered-panel-diff.json"), `${JSON.stringify(rendered, null, 1)}\n`);
    comparison.panel = { ...(comparison.panel ?? {}), renderedDifferences: rendered.controlDifferences.length, conditions: { original: o.conditions, rebuilt: r.conditions } };
  }

  // 3. settings files -----------------------------------------------------
  for (const side of ["original", "rebuilt"]) {
    for (const name of ["settings-defaults.json", "settings-recipe.json"]) {
      const file = path.join(outDir, "raw", side, name);
      if (fs.existsSync(file)) fs.copyFileSync(file, path.join(compareDir, "settings", `${side}-${name}`));
    }
  }

  await withHelperPage(async (page) => {
    // 4. exports ----------------------------------------------------------
    const exportsOut = {};
    const pairs = [
      ["png4k", o.exports?.png4k, r.exports?.png4k, "image/png"],
      ["png2k", o.exports?.png2k, r.exports?.png2k, "image/png"],
      ["jpg2k", o.exports?.jpg2k, r.exports?.jpg2k, "image/jpeg"],
      ["infinityPng2k", o.infinity?.exportPng2k, r.infinity?.exportPng2k, "image/png"],
      ["backgroundOffPng2k", o.backgroundOff?.exportPng2k, r.backgroundOff?.exportPng2k, "image/png"],
      ["backgroundOffJpg2k", o.backgroundOff?.exportJpg2k, r.backgroundOff?.exportJpg2k, "image/jpeg"],
    ];
    for (const [name, left, right, type] of pairs) {
      if (!left?.file || !right?.file) { exportsOut[name] = { comparable: false, reason: "export missing on one side", original: left ?? null, rebuilt: right ?? null }; continue; }
      const leftBytes = raw(left.file);
      const rightBytes = raw(right.file);
      const entry = {
        fileBytesIdentical: leftBytes.equals(rightBytes),
        files: { original: { bytes: left.bytes, mimeType: left.mimeType, name: left.name, sha256: left.sha256 }, rebuilt: { bytes: right.bytes, mimeType: right.mimeType, name: right.name, sha256: right.sha256 } },
      };
      entry.decoded = type === "image/png"
        ? (() => { const a = lib.decodePng(leftBytes); const b = lib.decodePng(rightBytes); return { original: lib.describePixels(a), rebuilt: lib.describePixels(b), ...lib.diffPixels(a, b) }; })()
        : await browserImageDiff(page, leftBytes, type, rightBytes, type);
      exportsOut[name] = entry;
      console.log(`export ${name}: ${entry.decoded.comparable ? (entry.decoded.identical ? "IDENTICAL pixels" : `differs in ${entry.decoded.differingPixels} px, max ${entry.decoded.maxChannelDifference}`) : `sizes differ ${JSON.stringify([entry.decoded.original.width, entry.decoded.original.height])} vs ${JSON.stringify([entry.decoded.rebuilt.width, entry.decoded.rebuilt.height])}`}`);
    }
    exportsOut.buttonLabels = { original: o.exports?.labels, rebuilt: r.exports?.labels };
    exportsOut.previewUntouchedByExport = {
      original: o.exports?.canvasAfterExports === o.defaults?.capture?.canvasDataUrlSha256,
      rebuilt: r.exports?.canvasAfterExports === r.defaults?.capture?.canvasDataUrlSha256,
    };
    comparison.exports = exportsOut;

    // 5. pictures -----------------------------------------------------------
    const picture = async (name, leftFile, rightFile, captions, options) => {
      if (!exists(leftFile) || !exists(rightFile)) { console.log(`picture ${name}: skipped (missing capture)`); return; }
      const bytes = await sideBySide(page, [
        { bytes: raw(leftFile), caption: captions[0], type: leftFile.endsWith(".jpg") ? "image/jpeg" : "image/png" },
        { bytes: raw(rightFile), caption: captions[1], type: rightFile.endsWith(".jpg") ? "image/jpeg" : "image/png" },
      ], options);
      fs.writeFileSync(path.join(compareDir, "pictures", name), bytes);
      console.log(`picture ${name}: ${(bytes.length / 1024).toFixed(0)} KB`);
    };
    const cap = (what) => [`ORIGINAL (old toolkit) — ${what}`, `REBUILT (latest toolkit) — ${what}`];
    await picture("01-defaults-page.jpg", o.defaults?.capture?.pageScreenshot?.file, r.defaults?.capture?.pageScreenshot?.file, cap("defaults, whole page"));
    await picture("02-defaults-scene.jpg", o.defaults?.capture?.sceneScreenshot?.file, r.defaults?.capture?.sceneScreenshot?.file, cap("defaults, product scene"));
    let index = 3;
    for (const name of ["prism", "wide-zone", "clean-text-no-wave", "next-two-cards"]) {
      await picture(`${String(index).padStart(2, "0")}-state-${name}.jpg`, o.states?.[name]?.sceneScreenshot?.file, r.states?.[name]?.sceneScreenshot?.file, cap(`state "${name}"`));
      index += 1;
    }
    await picture("07-infinity-on-page.jpg", o.infinity?.on?.pageScreenshot?.file, r.infinity?.on?.pageScreenshot?.file, cap("Infinity canvas on"));
    await picture("08-background-off-page.jpg", o.backgroundOff?.off?.pageScreenshot?.file, r.backgroundOff?.off?.pageScreenshot?.file, cap("Background off"));
    await picture("09-export-png-2k.jpg", o.exports?.png2k?.file, r.exports?.png2k?.file, cap("Export PNG, 2K"));
    await picture("10-export-jpg-2k.jpg", o.exports?.jpg2k?.file, r.exports?.jpg2k?.file, cap("Export JPG, 2K"));
    await picture("11-export-png-2k-background-off.jpg", o.backgroundOff?.exportPng2k?.file, r.backgroundOff?.exportPng2k?.file, cap("Export PNG 2K, Background off (checker = transparent)"), { checker: true });
    await picture("12-export-png-2k-infinity.jpg", o.infinity?.exportPng2k?.file, r.infinity?.exportPng2k?.file, cap("Export PNG 2K, Infinity canvas on"));
    await picture("13-panel.jpg", "raw/original/panel-2x.png", "raw/rebuilt/panel-2x.png", cap("panel at defaults (2x)"), { columnWidth: 700, maxHeight: 6000, quality: 0.86 });
    await picture("14-panel-prism.jpg", "raw/original/panel-prism-2x.png", "raw/rebuilt/panel-prism-2x.png", cap("panel, Style = Prism (2x)"), { columnWidth: 700, maxHeight: 6000, quality: 0.86 });
  });

  // 6. everything that is a plain observation pair ---------------------------
  comparison.infinity = {
    original: o.infinity && !o.infinity.error ? { backgroundOffWhileOn: o.infinity.backgroundOffWhileOn, backgroundOnAgain: o.infinity.backgroundOnAgain, before: { mode: o.infinity.before.canvasMode, rect: o.infinity.before.surfaceRect, backing: o.infinity.before.canvasBacking }, offAgain: { mode: o.infinity.offAgain.scene.canvasMode, rect: o.infinity.offAgain.scene.surfaceRect, sameAsDefaults: o.infinity.offAgain.canvasDataUrlSha256 === o.defaults?.capture?.canvasDataUrlSha256 }, on: { backing: o.infinity.on.scene.canvasBacking, mode: o.infinity.on.scene.canvasMode, rect: o.infinity.on.scene.surfaceRect, viewportBackground: o.infinity.on.scene.viewportBackground, world: o.infinity.on.scene.world }, persistedCanvasOn: o.infinity.persistedCanvasOn, removedControls: o.infinity.targetsBefore.filter((target) => !o.infinity.targetsOn.includes(target)) } : o.infinity,
    rebuilt: r.infinity && !r.infinity.error ? { backgroundOffWhileOn: r.infinity.backgroundOffWhileOn, backgroundOnAgain: r.infinity.backgroundOnAgain, before: { mode: r.infinity.before.canvasMode, rect: r.infinity.before.surfaceRect, backing: r.infinity.before.canvasBacking }, offAgain: { mode: r.infinity.offAgain.scene.canvasMode, rect: r.infinity.offAgain.scene.surfaceRect, sameAsDefaults: r.infinity.offAgain.canvasDataUrlSha256 === r.defaults?.capture?.canvasDataUrlSha256 }, on: { backing: r.infinity.on.scene.canvasBacking, mode: r.infinity.on.scene.canvasMode, rect: r.infinity.on.scene.surfaceRect, viewportBackground: r.infinity.on.scene.viewportBackground, world: r.infinity.on.scene.world }, persistedCanvasOn: r.infinity.persistedCanvasOn, removedControls: r.infinity.targetsBefore.filter((target) => !r.infinity.targetsOn.includes(target)) } : r.infinity,
  };
  comparison.interaction = { original: o.interaction ? { ...o.interaction, dragCapture: undefined } : null, rebuilt: r.interaction ? { ...r.interaction, dragCapture: undefined } : null };
  const strip = (stage) => (stage ? JSON.parse(JSON.stringify(stage, (key, value) => (key === "capture" ? undefined : value))) : null);
  comparison.canvasSize = { original: strip(o.canvasSize), rebuilt: strip(r.canvasSize) };
  comparison.pan = { original: o.pan ?? null, rebuilt: r.pan ?? null };
  comparison.settings = {
    crossImport: cross?.crossImport ?? null,
    handMade: cross?.handMade ?? null,
    original: o.settings ? { afterReset: o.settings.afterReset, defaultsFile: o.settings.defaultsFile, importOwnRecipe: o.settings.importOwnRecipe, recipeFile: o.settings.recipeFile, recipeScroll: o.settings.recipeScroll, resetButtonLabel: o.settings.resetButtonLabel } : null,
    rebuilt: r.settings ? { afterReset: r.settings.afterReset, defaultsFile: r.settings.defaultsFile, importOwnRecipe: r.settings.importOwnRecipe, recipeFile: r.settings.recipeFile, recipeScroll: r.settings.recipeScroll, resetButtonLabel: r.settings.resetButtonLabel } : null,
  };
  comparison.persistence = {
    original: o.defaults ? { key: o.defaults.persisted.key, localStorageKeys: o.defaults.localStorageKeys, version: o.defaults.persisted.version } : null,
    rebuilt: r.defaults ? { key: r.defaults.persisted.key, localStorageKeys: r.defaults.localStorageKeys, version: r.defaults.persisted.version } : null,
  };
  comparison.determinism = {
    original: { reloadGivesSamePixels: o.defaults?.reloadCanvasDataUrlSha256 === o.defaults?.capture?.canvasDataUrlSha256 },
    rebuilt: { reloadGivesSamePixels: r.defaults?.reloadCanvasDataUrlSha256 === r.defaults?.capture?.canvasDataUrlSha256 },
  };
  comparison.stageErrors = Object.fromEntries(["original", "rebuilt"].map((side) => [side, Object.fromEntries(Object.entries((side === "original" ? o : r)).filter(([, stage]) => stage?.error).map(([name, stage]) => [name, stage.error.split("\n")[0]]))]));

  fs.writeFileSync(path.join(compareDir, "comparison.json"), `${JSON.stringify(comparison, null, 1)}\n`);
  fs.writeFileSync(path.join(compareDir, "observations", "original.json"), `${JSON.stringify(original, null, 1)}\n`);
  fs.writeFileSync(path.join(compareDir, "observations", "rebuilt.json"), `${JSON.stringify(rebuilt, null, 1)}\n`);
  if (cross) fs.writeFileSync(path.join(compareDir, "observations", "cross.json"), `${JSON.stringify(cross, null, 1)}\n`);
  console.log("comparison written");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
~~~~
<!-- END FILE -->

<!-- BEGIN FILE: compare/dump-schema.ts -->
~~~~ts
import { appSchema } from "@/app/app-schema";

const out = {
  identity: (appSchema as any).identity,
  persistence: appSchema.persistence,
  settingsTransfer: (appSchema as any).settingsTransfer,
  canvas: appSchema.canvas,
  toolbar: appSchema.toolbar,
  modulePlan: {
    modules: (appSchema as any).modulePlan?.modules?.map((m: any) => m.id),
    capabilities: (appSchema as any).modulePlan?.capabilities?.map((c: any) => c.capabilityId),
  },
  assembly: (appSchema as any).assembly,
  sections: (appSchema.panels.controls?.sections ?? []).map((section: any) => ({
    id: section.id,
    title: section.title,
    actionGroup: section.actionGroup,
    layoutGroups: section.layoutGroups,
    visibleWhen: section.visibleWhen,
    controls: Object.fromEntries(
      Object.entries(section.controls).map(([id, c]: [string, any]) => [id, c]),
    ),
  })),
};
console.log(JSON.stringify(out, null, 1));
~~~~
<!-- END FILE -->

<!-- BEGIN FILE: tools/extract-overlay.cjs -->
~~~~js
// Copies every file of the work app that differs from, or is absent in, starter/ to overlay/.
const fs = require("node:fs");
const path = require("node:path");
const [work, starter, overlay] = process.argv.slice(2);
const skip = new Set(["node_modules", "dist", ".git", ".toolcraft", "test-results", "playwright-report"]);
function walk(root, dir = "", out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (dir === "" && skip.has(entry.name)) continue;
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(root, rel, out);
    else out.push(rel);
  }
  return out;
}
const workFiles = walk(work);
const starterFiles = new Set(walk(starter));
fs.rmSync(overlay, { force: true, recursive: true });
const added = [];
const changed = [];
for (const rel of workFiles) {
  const a = fs.readFileSync(path.join(work, rel));
  const exists = starterFiles.has(rel);
  if (exists && a.equals(fs.readFileSync(path.join(starter, rel)))) continue;
  (exists ? changed : added).push(rel);
  fs.mkdirSync(path.dirname(path.join(overlay, rel)), { recursive: true });
  fs.writeFileSync(path.join(overlay, rel), a);
}
const removed = [...starterFiles].filter((rel) => !workFiles.includes(rel));
console.log(JSON.stringify({ added: added.length, changed, removed, addedFiles: added }, null, 1));
~~~~
<!-- END FILE -->
