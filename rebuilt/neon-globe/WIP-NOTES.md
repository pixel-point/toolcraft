# WIP notes: neon-globe rebuilt on the latest toolkit

Stopped on request before the report and the `compare/` folder were written. Repository commit `2aed6a0` (main). Everything below was measured in the stopped session (cloud container, Linux, headless Chromium build 1243 from the pre-installed Playwright 1.63); nothing is an expectation.

## State in one paragraph

The port itself is finished and verified on a fresh assembly: `overlay/` (111 files), `assemble.sh` and `removed.txt` (empty list) are final. The comparison original ↔ rebuilt ran for the panel, the scene stills, the canvas modes and all exports; settings export/import, the interaction checks and persistence were not reached. `REBUILD-REPORT.md` and `compare/` do not exist yet; drafts of report sections 1 and 2 and all comparison scripts are in the appendix of this file so that nothing has to be rewritten.

## Done

- **Baseline (brief point 4).** `examples/neon-globe` installed with its own lockfile (`npm ci`), `npx vitest run src`: 2 files failed, 85 passed, 9 skipped; 3 tests failed, 566 passed, 9 skipped. The three failures under its own old toolkit:
  1. `src/app/app-acceptance.product-worklog.test.ts` › "requires product apps to replace the starter worklog with decision evidence" (4 messages: Iteration 32 "Verification must contain exactly one bare `npm run verify:delivery` command…" and "ordinary-product-work cannot carry performance request authority"; Iteration 33 "must include exactly one Verification:" and the same authority message).
  2. `src/app/app-performance.lifecycle.test.ts` › "publishes separate functional acceptance and performance gates" (package script `test:feature` is the gallery workflow's, not `run-feature-verification.mjs`).
  3. `src/app/app-performance.lifecycle.test.ts` › "documents adaptive delivery routing without command-shaped authority" (the old docs mention `Tier N`).
  The original also passes its own `tsc`, full integrity, code health and docs checks, and `vite build` works (this build is the comparison side).
- **Pristine starter** (copied, `npm install`): `tsc -p tsconfig.json --noEmit` gives exactly the two known errors (`timeline-keyframe-row.tsx(326,21)`, `timeline-panel.tsx(391,7)`); `vitest run src`: 103 files passed, 9 skipped; 711 tests passed.
- **The port.** Product files only; no toolkit edit was needed. Changes relative to the example (16 product files changed, 2 new product modules, 52 files byte-identical):
  - `src/app/app-schema.ts`: `defineToolcraft({ defaults: appDefaults, base: { canvas, identity, panels, toolbar }, modules: [spatialViewModule(), imageExportModule()] })`; the authored Image Export section and the export action deleted (the module owns them, same labels/options/defaults; section id becomes `runtime.image-export`). `app-defaults.json` stays the starter's `null` (the example had no saved defaults).
  - `src/app/app-composition.tsx`: `composeToolcraftApp(appSchema, { actions: { onPanelAction }, renderer: { pipelineRegistration }, scene: { canvasContent, rasterFrameRenderer, sceneBoundsProvider } })`.
  - `src/app/globe-renderer.tsx`: preview no longer paints the background (`shouldIncludeToolcraftPreviewBackground` is gone); the whole-state selector that fed it removed. `globe-frame.ts` unchanged (the embed player still uses its `includeBackground`).
  - `src/app/globe-renderer-pipeline.ts`: `sceneBounds: { kind: "intrinsic", reason }` on `globe-geometry`, `globe-logo-loop-state`, `globe-raster`.
  - Acceptance data: 28 rows `browser: true` + `browserTestName` → exact descriptors through a new helper `src/app/app-browser-proof.ts` (`extended-io` only for the 5 rows with export/persistence evidence); `exportCleanTestName` dropped; `finiteSelectors` on every inventory entry (`parameter`: `export.includeBackground`, `globe.latitudeCount`, `globe.outline`, `export.image.format`, `export.image.resolution`); Image Export inventory id `runtime.image-export`; the inventory moved to a new `src/app/app-control-inventory.ts` (keeps `app-acceptance-data.ts` under the 700-line code-health budget).
  - `src/app/app-schema.test.ts`: kept as a product test (in this app it is 8.6 KB of globe assertions, not the old template test), four toolkit-owned assertions updated (`runtime.defaults` / "Settings", `runtime.image-export` twice, browser descriptor). It replaces the starter's neutral file, so `removed.txt` is empty.
  - Product e2e specs: nine `test.setTimeout(…)` calls removed (7 files), `target` option removed in the background spec, Infinity export evidence call updated (`decodedPixelHash`, `expectedSize: { finite, infinite }`). They type-check against the latest harness; **not executed**.
  - `package.json`: the starter's plus product scripts `build:embed`, `test:embed`; `.gitignore`: the starter's plus `dist-embed`. `cmdk` dropped; no product package was missing.
  - Worklog: legacy text imported with `node scripts/toolcraft-journal.mjs import` (archive sha256 `6c46130b…`, 34 records in `docs/agent-journal/`), then one entry `Iteration 34 - Rebuild on the latest Toolcraft toolkit`, `Change ID` / `Active change` `73177b34-7f1b-4aa9-a96d-a073c69f5bc2` with a matching journal record. No earlier entry edited.
  - Not carried: the old toolkit copy and its protected files, `app-identity.ts` and `index.html` (the starter's stay: id `toolcraft`, title "Toolcraft"), `toolcraft-release.json`, `scripts/gallery-*`, `docs/toolcraft/gallery-workflow.md`, `.agents/skills/*`, `package-lock.json`.
- **Done-means 1 and 2 on a fresh assembly** (`assemble.sh` into an empty folder, `npm install`):
  - `tsc -p tsconfig.json --noEmit`: only the two known toolkit errors.
  - `vitest run src`: 1 file failed, 113 passed, 9 skipped; 1 test failed, 804 passed, 9 skipped. The one failure is the worklog test the original already fails. Its messages now: Iteration 32 and 33 as before (legacy), plus one the newer validator adds: the legacy entry "2026-09-15 — Accepted existing release…" sits outside the Decision Trail. History was not rewritten. The new Iteration 34 entry produces no message.
  - `node scripts/check-toolcraft-integrity.mjs --platform-only`: "Toolcraft integrity check passed (877 files)". `node scripts/check-toolcraft-docs.mjs`: passed. `npx vite build`: `dist` written.
  - `diff -rq starter <assembled>` (without `node_modules`, `dist`, and the lockfile npm writes): 9 "Files differ" (`.gitignore`, `package.json`, `docs/toolcraft/agent-worklog.md`, `e2e/app-controls.spec.ts`, `src/app/app-acceptance-data.ts`, `app-composition.tsx`, `app-performance.ts`, `app-schema.test.ts`, `app-schema.ts`), 56 "Only in <assembled>" (all product), no "Only in starter".
  - The fresh assembly's `dist` is byte-identical (16 files, sha256) to the build the comparison drove.
- **Full checks, run once, reported, not fixed (brief point 8).** `check-toolcraft-integrity.mjs` (full) and `check-toolcraft-code-health.mjs` fail on the product source boundary: 41 findings in 6 files (`src/embed/globe-player.ts` 16, `globe-band-renderer.ts` 10, `globe-projection.ts` 10, `globe-frame.ts` 3, `globe-logo-mask.ts` 1, `globe-renderer.tsx:147` 1). No stack overflow: the renderer is Canvas 2D, `three` is used for vector math only.
- **Extra finding.** With the example's lockfile versions (plus `@emotion/is-prop-valid`, minus `cmdk`) the rebuilt app's `tsc` exits 0: the two "known" errors come from today's dependency resolution (`@types/react` 19.3.x / csstype), not from product code. Fresh install vs lockfile differs in react 19.2.8 → 19.3.1, `@base-ui/react` 1.7.0 → 1.9.0, `react-resizable-panels` 4.12.3 → 4.27.0, vite 8.2.1 → 8.4.0, tailwindcss 4.3.3 → 4.3.5.

## Two facts that differ from the brief

- **No Toolcraft timeline.** Neither side has one (`appSchema.panels.timeline` undefined, no `timeline.*` capability). The logo motion is an autonomous loop on `performance.now()`, restarted by the `Run logos` action. No `timelineModule()`, no transport to pause. Stills were made with a frozen page clock (see traps).
- **Canvas 2D, not WebGL.** `rendererTechnique.gpu` does not apply; `app-performance.ts` is byte-identical to the example's and passes.

## Comparison: measured so far (original :4300 ↔ rebuilt :4301, same script)

- **Scene stills, canvas backing (`toDataURL`), 3840×2160, clock frozen, states `defaults`, `grid`, `bands`, `timing`, each "hold" (2000 ms after `Run logos`) and "moving" (3600 ms):** where the rebuilt canvas is opaque (≈1.92 M px) 0 pixels differ from the original. Raw backing differs only by ownership of the background: original 100 % opaque, rebuilt 23.1 % opaque / 76.8 % transparent. Rebuilt composited over the Background colour vs original: at most 25 px differ, by 1 level (8-bit rounding of edge pixels); `timing` 0 px.
- **Screenshots of the artboard (what the page composites), 1920×1080:** `defaults` 5 px ±1, `grid` 3 px ±1, `bands` 10 px ±1, `timing` identical.
- **State `colors-crt` (Sphere `#102040`, Lines `#FFCC00`, Background `#203050`, CRT 40):** the one visible difference. Original preview: scanlines and flicker also darken the background (12 distinct colours in a background column, screenshot differs in 1,594,607 px, max delta 6). Rebuilt preview: background is the pure colour (runtime layer under a transparent canvas). The **export is identical on both sides and keeps the darkening** (14 distinct colours in a background column, never pure `#203050`), because both runtimes fill the background in the same 2D context before the product pass (`export/artifact-frame-renderer.ts`, same code). So on the latest toolkit preview and export disagree for a non-black background with CRT > 0. Not changed in the product; needs the owner's decision. At the default black background nothing is visible.
- **Exports, all 8 byte-identical files on both sides:** PNG 4K default (4096×2304, 2,029,402 bytes), PNG 2K default, JPG 2K, PNG 2K Background off (76.8 % transparent), PNG 2K colours+CRT, PNG 2K bands state, PNG 2K Infinity (2048×1152), PNG 2K with canvas 1:1 (2048×2048). File name `landing-globe.png` / `.jpg` on both. Bug (a) of the brief is absent (export draws from `frame`, preview from `useToolcraftProductSceneFrame`). Button label with JPG selected: original "Export PNG", rebuilt "Export JPG".
- **Canvas modes:**
  | Step | Original | Rebuilt |
  | - | - | - |
  | Infinity on, then Background off | falls back to finite (old runtime couples them) | stays Infinity |
  | type Canvas width 1280 | 1280×1080, ratio `Custom` | 1280×720, ratio stays 16:9 |
  | type Canvas height 720 | 1920×720, `Custom` | 1280×720, 16:9 |
  | aspect 1:1 | 1080×1080 | 1080×1080 |
  | Resolution scale 1 | backing 1920×1080 | backing 1920×1080 |
  | finite background | painted by the product canvas | `div[data-toolcraft-finite-background-layer]` at the artboard rect; absent with Background off or Infinity |
  The scene rect stays 1920×1080 at the same place in every mode on both sides.
- **Panel:** 43 controls in the resolved schema; 12 differ, all runtime-owned. All 32 product controls and the two Image Export selects keep label, type, default, min, max, step, unit, options, condition and description.
  - `runtime.settingsTransfer`: old in headerless `runtime.setup` ("Setup", title not shown), buttons `Export Settings`, `Import Settings`; new in headerless `runtime.defaults`, buttons `Import Settings`, `Export Settings`.
  - `runtime.setup`: new title "Settings" shown, with collapse and section reset (old: no header).
  - New controls: `canvas.workspaceBackground` ("Workspace", select Blanc / Dots, default Dots, right of Background color), `canvas.rotationLocked` ("Lock rotation", switch, default off, with help, last row of Settings).
  - Image Export section id `image-export` → `runtime.image-export`.
  - Aspect ratio `Custom`: the rebuilt side shows extra `Ratio W` / `Ratio H` inputs.
  - Identity: title "Neon Globe 2" → "Toolcraft"; storage key `toolcraft:neon-globe-2:state:v2` → `toolcraft:toolcraft:state:v2`; settings file name `neon-globe-2-settings.json` → `toolcraft-settings.json`.
  - Toolbar buttons equal: Undo, Redo, Zoom out, Zoom in, Light theme, Center canvas.

## Not done

1. Driver scenarios never reached: `settingsExport`, `settingsImport` (own file, the other side's file, and `src/embed/landing-preset.json`, a version 2 `neon-globe-2` file), `interaction` (orbit drag and resulting pose, the same with Lock rotation on, plain drag vs Space-drag pan, Ctrl+wheel), `viewport` (Infinity → finite offset, zoom buttons, Reset controls, gizmo double-click), `persistence`.
2. `compare/` (pictures, JSON, scripts, check logs) and `REBUILD-REPORT.md` are not written. Sections 3 (comparison), 4 (for an embedder) and 5 (not done / not verified) are not drafted; drafts of 1 and 2 are in the appendix.
3. The lockfile-pinned variant of the rebuilt app was installed and built but not driven (purpose: separate toolkit effects from dependency-version effects).
4. Live demo: `https://toolcraft.sh/demos/neon-globe` is not reachable from the cloud environment (proxy answers 403 to CONNECT: the host is not in the environment's allowed domains). Not compared.
5. Product e2e specs not executed: the project's Playwright (1.65.1) wants Chromium build 1255, the container ships 1243, and `playwright install` was not run. `verify:delivery`, `test:feature`, `test:browser`, `verify:perf` not run. `node --test scripts/*.test.mjs` was started and stopped unfinished.
6. `npm run build` (= `tsc && vite build`, also the `vercel.json` build command) stops at the two toolkit type errors with today's dependency resolution, exactly as in the untouched starter; `vite build` alone works.

## Exact next steps

1. `bash rebuilt/neon-globe/assemble.sh <empty folder>`, `npm install`, `npx vite build`; in `examples/neon-globe`: `npm ci`, `npx vite build`.
2. Serve both: `npx vite preview --port 4300 --strictPort --host 127.0.0.1` in `examples/neon-globe`, the same with `--port 4301` in the assembled folder.
3. Save the appendix scripts as files, copy `examples/neon-globe/src/embed/landing-preset.json` to `fixtures/` next to the driver, run `node compare-driver.cjs <raw>` (all scenarios ≈ 20 minutes; `settingsExport` must precede `settingsImport`), then `python3 compare-analyze.py <raw> <out>` and `python3 compare-panel.py schema-original.json schema-rebuilt.json <raw> <out>` (the schema files come from `npx vite-node dump-schema.ts` run inside each app folder).
4. Check what the code says for the unmeasured items (read in both toolkit copies, not yet measured): settings version 2 → 3 with an exact envelope and another `appId`, so cross-import is refused both ways; mouse pan only with Space held; Infinity → finite no longer resets the view offset; zoom buttons keep the viewport centre; "Reset controls" no longer zeroes the Infinity offset; gizmo double-click resets the pose; Lock rotation makes `beginToolcraftOrientationInteraction` return `null`, and the product's orbit surface uses the runtime hook `useToolcraftModelOrbitInteraction`, so bug (c) should need no product change. Bug (b) is absent by reading: the product never dispatches and never compares stored values.
5. Write `REBUILD-REPORT.md` (sections 1–5) and `compare/` (< 15 MB: the side-by-side JPEGs are ≈ 200 KB each), delete this file, commit, push.

## Traps met

- Split by manifest, and check `src/app/app-schema.test.ts` per app: here it is a product test.
- The starter has no lockfile; a fresh install is not the original's dependency set.
- Stills: `page.clock.install({ time })` before `goto`, let the app load, `page.clock.pauseAt(T)`, click `Run logos` (restarts the loop at the frozen instant), then `page.clock.fastForward(ms)`. `runFor` replays every frame and takes ≈ 30 s per 2 s at 4K; `fastForward` draws one frame and gives the same pixels. Identical hashes across repeated runs on each side.
- The rebuilt preview canvas is transparent outside the globe: compare (a) where it is opaque and (b) after compositing over the Background colour, not raw bytes.
- Use a 2700×1300 viewport at device scale 1: the 1920×1080 artboard sits at (390, 110) clear of the panel (x ≥ 2390) and the toolbar.
- Select popups: wait for `aria-expanded="true"` and query `[role="option"]:visible`; hidden options of other selects stay in the DOM.
- Sliders are set through the "Edit <label> value" button and its textbox; colours through `input[aria-label="<label> hex"]`. The `<input type="range">` step in the DOM is `0.001`; take steps from the resolved schema.
- Downloads: patch `URL.createObjectURL` and `HTMLAnchorElement.prototype.click`; imports: patch `HTMLInputElement.prototype.click`, then set `files` through a `DataTransfer` and dispatch `change`; patch `window.alert`.
- With the frozen clock each slider edit takes several seconds (the page redraws 4K frames); the full driver needs about 20 minutes.
- The newer worklog validator also makes `selectToolcraftDecisionTrailIteration` throw on the legacy entry outside the Decision Trail; `verify:delivery` / `test:feature` will stop there until the owner decides what to do with that legacy entry.

## Appendix A: comparison scripts (save each block under the given name)

Run from one folder; `fixtures/landing-preset.json` is a copy of `examples/neon-globe/src/embed/landing-preset.json`.

### `compare-driver.cjs`

````js
// Drives the original neon-globe build and the rebuilt one with the same steps
// in headless Chromium and writes raw observations for compare-analyze.py.
//
//   node compare-driver.cjs <outDir> [scenario ...]
//
// Sides are served locally (vite preview):
//   original  http://127.0.0.1:4300/   built from examples/neon-globe as it is
//   rebuilt   http://127.0.0.1:4301/   built from the assembled rebuilt app
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const SIDES = {
  original: process.env.ORIGINAL_URL || "http://127.0.0.1:4300/",
  rebuilt: process.env.REBUILT_URL || "http://127.0.0.1:4301/",
};
const OUT = path.resolve(process.argv[2] || "compare-raw");
const ONLY = process.argv.slice(3);
const VIEWPORT = { width: 2700, height: 1300 };
const T0 = new Date("2026-01-01T00:00:00Z");
const CANVAS = 'canvas[aria-label="Landing globe preview"]';

const results = {};
const note = (side, key, value) => {
  results[side] ??= {};
  results[side][key] = value;
};
const save = (side, name, data) => {
  const file = path.join(OUT, side, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  return file;
};
const saveJson = (side, name, value) =>
  save(side, name, JSON.stringify(value, null, 2));
const dataUrlToBuffer = (url) => Buffer.from(url.split(",")[1], "base64");

// Patches applied before any page script: a refused settings import calls
// window.alert (which blocks), the import opens a file input, and every
// download goes through URL.createObjectURL plus an <a download> click.
function initPatches() {
  const tc = (window.__tc = {
    alerts: [],
    anchors: [],
    blobs: [],
    fileInputs: [],
  });
  window.alert = (message) => {
    tc.alerts.push(String(message));
  };
  window.confirm = (message) => {
    tc.alerts.push(`confirm:${String(message)}`);
    return true;
  };
  delete window.showSaveFilePicker;
  delete window.showOpenFilePicker;
  const inputClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function patchedClick() {
    if (this.type === "file") {
      tc.fileInputs.push(this);
      return undefined;
    }
    return inputClick.call(this);
  };
  const createObjectURL = URL.createObjectURL;
  URL.createObjectURL = function patchedCreateObjectURL(object) {
    const url = createObjectURL.call(URL, object);
    tc.blobs.push({ blob: object, size: object.size, type: object.type, url });
    return url;
  };
  const anchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function patchedAnchorClick() {
    if (this.download) {
      tc.anchors.push({ download: this.download, href: this.href });
      return undefined; // the blob is read through __tc.blobs instead
    }
    return anchorClick.call(this);
  };
}

async function open(browser, side, { clock = false } = {}) {
  const context = await browser.newContext({
    acceptDownloads: true,
    deviceScaleFactor: 1,
    viewport: VIEWPORT,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  const logs = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      logs.push(`${message.type()}: ${message.text().slice(0, 400)}`);
    }
  });
  page.on("pageerror", (error) => logs.push(`pageerror: ${String(error).slice(0, 400)}`));
  await page.addInitScript(initPatches);
  if (clock) await page.clock.install({ time: T0 });
  await page.goto(SIDES[side], { waitUntil: "load" });
  await page.waitForFunction(
    (selector) => {
      const canvas = document.querySelector(selector);
      return canvas && canvas.width > 300;
    },
    CANVAS,
    { polling: 100 },
  );
  await page.waitForTimeout(400);
  return { context, logs, page };
}

const control = (page, target) =>
  page.locator(`[data-toolcraft-control-target="${target}"]`);

async function setRange(page, target, value) {
  const item = control(page, target);
  await item.scrollIntoViewIfNeeded();
  await item.locator('button[aria-label^="Edit "][aria-label$=" value"]').first().click();
  const input = item.getByRole("textbox").first();
  await input.fill(String(value));
  await input.press("Enter");
}

async function setSwitch(page, target, checked) {
  const item = control(page, target);
  await item.scrollIntoViewIfNeeded();
  const toggle = item.getByRole("switch");
  if ((await toggle.getAttribute("aria-checked")) !== String(checked)) await toggle.click();
}

async function setColor(page, label, hex) {
  const input = page.locator(`input[aria-label="${label} hex"]`);
  await input.scrollIntoViewIfNeeded();
  await input.fill(hex);
  await input.press("Enter");
}

async function setText(page, target, value) {
  const input = control(page, target).locator("input").first();
  await input.scrollIntoViewIfNeeded();
  await input.fill(String(value));
  await input.press("Enter");
}

async function openSelect(page, target) {
  const item = control(page, target);
  await item.scrollIntoViewIfNeeded();
  const trigger = item.getByRole("combobox").first();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await trigger.click();
    await page.waitForTimeout(250);
    if ((await trigger.getAttribute("aria-expanded")) === "true") break;
  }
  const options = page.locator('[role="option"]:visible');
  await options.first().waitFor();
  return options;
}

async function listSelectOptions(page, target) {
  const options = await openSelect(page, target);
  const labels = (await options.allInnerTexts()).map((text) => text.trim());
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  return labels;
}

async function chooseSelect(page, target, label) {
  const options = await openSelect(page, target);
  await options.filter({ hasText: new RegExp(`^${label}$`) }).last().click();
  await page.waitForTimeout(250);
}

// One DOM reading of the controls panel: sections in order, controls in order,
// with what the page really shows.
async function snapshotPanel(page) {
  return page.evaluate(() => {
    const text = (element) => (element?.textContent ?? "").replace(/\s+/g, " ").trim();
    const shell = document.querySelector("[data-toolcraft-controls-panel-shell]");
    const sections = [
      ...document.querySelectorAll("[data-toolcraft-controls-section-anchor]"),
    ].map((section) => {
      const id = section
        .getAttribute("data-toolcraft-controls-section-anchor")
        .replace("toolcraft-controls-section-", "");
      const titleElement =
        section.querySelector("[data-control-section-title-text]") ??
        section.querySelector("h2, h3, h4");
      const collapse = section.querySelector("[data-control-section-collapse-button]");
      const collapseLabel = collapse?.getAttribute("aria-label") ?? "";
      const titleFromCollapse = /^(?:Collapse|Expand) (.*) section$/.exec(collapseLabel)?.[1];
      const reset = section.querySelector("[data-control-section-reset-button]");
      const controls = [];
      for (const element of section.querySelectorAll(
        "[data-toolcraft-control-target], [data-toolcraft-control-targets]",
      )) {
        const single = element.getAttribute("data-toolcraft-control-target");
        const targets = single
          ? [single]
          : JSON.parse(element.getAttribute("data-toolcraft-control-targets"));
        const fields = single
          ? [element]
          : [...element.querySelectorAll('[data-slot="field"]')];
        targets.forEach((target, index) => {
          const field = fields[index] ?? element;
          const range = field.querySelector('input[type="range"]');
          const toggle = field.querySelector('[role="switch"]');
          const combobox = field.querySelector('[role="combobox"]');
          const hex = field.querySelector('input[aria-label$=" hex"]');
          const buttons = [...field.querySelectorAll('button[data-slot="button"]')]
            .filter((button) => !button.getAttribute("aria-label")?.startsWith("Pick "))
            .map((button) => text(button));
          const plainInput = field.querySelector('input[data-slot="input"]:not([aria-label$=" hex"])');
          const label =
            text(field.querySelector('[data-slot="template-field-label-text"]')) ||
            field.querySelector('[data-slot="label"]')?.getAttribute("title") ||
            null;
          let kind = "unknown";
          let value = null;
          const extra = {};
          if (range) {
            kind = "slider";
            value = Number(range.getAttribute("aria-valuenow"));
            extra.min = Number(range.min);
            extra.max = Number(range.max);
            extra.shown = text(
              field.querySelector('button[aria-label^="Edit "][aria-label$=" value"]'),
            );
            extra.variant = field
              .querySelector('[data-slot="slider"]')
              ?.getAttribute("data-variant");
          } else if (toggle) {
            kind = "switch";
            value = toggle.getAttribute("aria-checked") === "true";
          } else if (combobox) {
            kind = "select";
            value = combobox.getAttribute("title") ?? text(combobox);
          } else if (hex) {
            kind = "color";
            value = hex.value;
          } else if (plainInput) {
            kind = "text";
            value = plainInput.value;
          } else if (buttons.length > 0) {
            kind = "buttons";
            value = buttons;
          }
          controls.push({
            hasHelp: Boolean(field.querySelector("[data-control-field-help]")),
            kind,
            label,
            target,
            value,
            ...extra,
          });
        });
      }
      return {
        collapsed: section.getAttribute("data-collapsed"),
        controls,
        hasCollapse: Boolean(collapse),
        hasReset: Boolean(reset),
        id,
        sticky: section.hasAttribute("data-toolcraft-section-actions"),
        title: text(titleElement) || titleFromCollapse || null,
        titleShownAs: titleElement ? getComputedStyle(titleElement).textTransform : null,
      };
    });
    return {
      panelTitle: text(shell?.querySelector('[data-slot="properties-panel-header"] p')),
      sections,
    };
  });
}

async function readCanvasState(page) {
  return page.evaluate((selector) => {
    const rect = (element) => {
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return [box.x, box.y, box.width, box.height].map((value) => Math.round(value * 100) / 100);
    };
    const canvas = document.querySelector(selector);
    const world = document.querySelector("[data-toolcraft-canvas-world]");
    const surface = document.querySelector("[data-toolcraft-canvas-surface]");
    const gizmo = document.querySelector("canvas[data-toolcraft-orientation-pose]");
    const finiteBackground = document.querySelector("[data-toolcraft-finite-background-layer]");
    return {
      backing: canvas ? [canvas.width, canvas.height] : null,
      canvasRect: rect(canvas),
      finiteBackgroundLayer: finiteBackground
        ? { color: getComputedStyle(finiteBackground).backgroundColor, rect: rect(finiteBackground) }
        : null,
      gizmo: gizmo
        ? {
            ariaDisabled: gizmo.getAttribute("aria-disabled"),
            opacity: getComputedStyle(gizmo).opacity,
            parentOpacity: getComputedStyle(gizmo.parentElement).opacity,
            pose: JSON.parse(gizmo.getAttribute("data-toolcraft-orientation-pose")),
          }
        : null,
      mode: surface?.getAttribute("data-toolcraft-canvas-mode") ?? null,
      offset: world
        ? [
            Number(world.getAttribute("data-toolcraft-canvas-offset-x")),
            Number(world.getAttribute("data-toolcraft-canvas-offset-y")),
          ]
        : null,
      sceneRect: rect(document.querySelector("[data-toolcraft-product-scene]")),
      surfaceRect: rect(surface),
      zoom: world ? Number(world.getAttribute("data-toolcraft-canvas-zoom")) : null,
    };
  }, CANVAS);
}

const backingDataUrl = (page) =>
  page.evaluate((selector) => document.querySelector(selector).toDataURL("image/png"), CANVAS);

// Freezes the page clock at a fixed instant, restarts the logo loop there and
// captures the backing pixels at fixed offsets. Both sides see the same
// performance.now() and requestAnimationFrame timestamps.
async function captureStills(page, side, name, slot, { clip } = {}) {
  await page.clock.pauseAt(new Date(T0.getTime() + slot * 120000));
  await page.getByRole("button", { name: "Run logos" }).click();
  const frames = {};
  let elapsed = 0;
  for (const [label, at] of [["hold", 2000], ["moving", 3600]]) {
    await page.clock.fastForward(at - elapsed);
    elapsed = at;
    const now = await page.evaluate(() => performance.now());
    save(side, `stills/${name}-${label}.png`, dataUrlToBuffer(await backingDataUrl(page)));
    frames[label] = { now };
    if (label === "hold") {
      const state = await readCanvasState(page);
      frames.state = state;
      const box = clip ?? state.sceneRect;
      const region = {
        height: Math.min(box[3], VIEWPORT.height - Math.max(0, box[1])),
        width: Math.min(box[2], 2380 - Math.max(0, box[0])),
        x: Math.max(0, box[0]),
        y: Math.max(0, box[1]),
      };
      save(side, `screens/${name}.png`, await page.screenshot({ clip: region }));
      frames.screenClip = region;
    }
  }
  await page.clock.resume();
  return frames;
}

const STATES = {
  defaults: async () => {},
  grid: async (page) => {
    await setRange(page, "globe.latitudeCount", 14);
    await setRange(page, "globe.meridianCount", 28);
    await setRange(page, "globe.lineWidth", 3);
    await setSwitch(page, "globe.outline", false);
  },
  bands: async (page) => {
    await setRange(page, "bands.distance", 8);
    await setRange(page, "bands.dotSize", 2.5);
    await setRange(page, "bands.columnSpacing", 6);
    await setRange(page, "bands.band1.position", 40);
    await setRange(page, "bands.band1.width", 30);
    await setRange(page, "bands.band3.position", -55);
    await setRange(page, "bands.band3.width", 24);
    await setRange(page, "logos.dxc.finalPosition", 30);
    await setRange(page, "logos.prada.finalPosition", 50);
    await setRange(page, "logos.meta.scale", 60);
    await setRange(page, "logos.zillow.scale", 130);
  },
  "colors-crt": async (page) => {
    await setColor(page, "Sphere", "#102040");
    await setColor(page, "Lines", "#FFCC00");
    await setColor(page, "Background color", "#203050");
    await setRange(page, "effects.crtIntensity", 40);
  },
  timing: async (page) => {
    await setRange(page, "logos.holdSeconds", 1);
    await setRange(page, "logos.speed", 1);
  },
};

const scenarios = {
  // --- the controls panel as the page shows it --------------------------------
  async panel(browser, side) {
    const { context, logs, page } = await open(browser, side);
    const base = await snapshotPanel(page);
    const options = {};
    for (const target of [
      "canvas.aspectRatio",
      "export.image.format",
      "export.image.resolution",
      "canvas.workspaceBackground",
    ]) {
      if ((await control(page, target).count()) > 0) {
        options[target] = await listSelectOptions(page, target);
      }
    }
    const targetsOf = (snapshot) =>
      snapshot.sections.flatMap((section) => section.controls.map((item) => item.target));
    const conditions = {};
    await setSwitch(page, "canvas.infinity", true);
    await page.waitForTimeout(300);
    conditions.infinityOn = targetsOf(await snapshotPanel(page));
    await setSwitch(page, "canvas.infinity", false);
    await setSwitch(page, "export.includeBackground", false);
    await page.waitForTimeout(300);
    conditions.backgroundOff = targetsOf(await snapshotPanel(page));
    await setSwitch(page, "export.includeBackground", true);
    await chooseSelect(page, "canvas.aspectRatio", "Custom");
    await page.waitForTimeout(300);
    const custom = await snapshotPanel(page);
    conditions.aspectCustom = custom.sections
      .flatMap((section) => section.controls)
      .filter((item) => item.target.startsWith("canvas."));
    conditions.aspectCustomInputs = await control(page, "canvas.aspectRatio").evaluate((element) =>
      [...element.querySelectorAll("label, input")].map(
        (node) =>
          `${node.tagName.toLowerCase()}:${node.getAttribute("title") ?? node.getAttribute("aria-label") ?? node.textContent.trim() ?? ""}${node.tagName === "INPUT" ? `=${node.value}` : ""}`,
      ),
    );
    const exportLabels = {};
    const footer = page.locator("[data-toolcraft-section-actions] button");
    exportLabels.png = (await footer.allInnerTexts()).map((text) => text.trim());
    await chooseSelect(page, "export.image.format", "JPG");
    exportLabels.jpg = (await footer.allInnerTexts()).map((text) => text.trim());
    const toolbar = await page.evaluate(() =>
      [...document.querySelectorAll("[data-toolcraft-inspect-toolbar] button")].map(
        (button) => button.getAttribute("aria-label") ?? button.textContent.trim(),
      ),
    );
    const meta = await page.evaluate(() => ({
      localStorageKeys: Object.keys(localStorage),
      title: document.title,
    }));
    saveJson(side, "panel.json", { base, conditions, exportLabels, meta, options, toolbar });
    await page.screenshot({ path: path.join(OUT, side, "panel-top.png"), clip: { height: 1280, width: 310, x: 2385, y: 5 } });
    note(side, "panelLogs", logs);
    await context.close();
  },

  // --- the scene, made still by a frozen page clock ----------------------------
  async stills(browser, side) {
    const out = {};
    let slot = 1;
    for (const [name, apply] of Object.entries(STATES)) {
      const { context, logs, page } = await open(browser, side, { clock: true });
      await apply(page);
      await page.waitForTimeout(300);
      out[name] = await captureStills(page, side, name, slot);
      out[name].logs = logs;
      slot += 1;
      await context.close();
    }
    saveJson(side, "stills.json", out);
  },

  // --- canvas modes: finite / Background off / Infinity / other sizes ----------
  async modes(browser, side) {
    const out = {};
    const run = async (name, slot, apply, clip) => {
      const { context, page } = await open(browser, side, { clock: true });
      const before = await readCanvasState(page);
      const applied = (await apply(page)) ?? {};
      await page.waitForTimeout(400);
      out[name] = { applied, before, ...(await captureStills(page, side, name, slot, { clip })) };
      out[name].panelCanvasControls = (await snapshotPanel(page)).sections
        .flatMap((section) => section.controls)
        .filter((item) => item.target.startsWith("canvas.") || item.target === "export.includeBackground");
      await context.close();
    };
    const viewportClip = [0, 0, 2380, 1300];
    await run("background-off", 11, async (page) => {
      await setSwitch(page, "export.includeBackground", false);
    });
    await run("background-off-colored", 12, async (page) => {
      await setColor(page, "Background color", "#203050");
      await setSwitch(page, "export.includeBackground", false);
    });
    await run("infinity", 13, async (page) => {
      await setSwitch(page, "canvas.infinity", true);
    }, viewportClip);
    await run("infinity-background-off", 14, async (page) => {
      await setSwitch(page, "canvas.infinity", true);
      await setSwitch(page, "export.includeBackground", false);
    }, viewportClip);
    await run("infinity-colored", 15, async (page) => {
      await setColor(page, "Background color", "#203050");
      await setSwitch(page, "canvas.infinity", true);
    }, viewportClip);
    await run("typed-width-1280", 16, async (page) => {
      await setText(page, "canvas.size.width", 1280);
      await page.waitForTimeout(300);
      return {
        aspect: await control(page, "canvas.aspectRatio").getByRole("combobox").first().getAttribute("title"),
        height: await control(page, "canvas.size.height").locator("input").first().inputValue(),
        width: await control(page, "canvas.size.width").locator("input").first().inputValue(),
      };
    }, viewportClip);
    await run("typed-height-720", 17, async (page) => {
      await setText(page, "canvas.size.height", 720);
      await page.waitForTimeout(300);
      return {
        aspect: await control(page, "canvas.aspectRatio").getByRole("combobox").first().getAttribute("title"),
        height: await control(page, "canvas.size.height").locator("input").first().inputValue(),
        width: await control(page, "canvas.size.width").locator("input").first().inputValue(),
      };
    }, viewportClip);
    await run("aspect-1-1", 18, async (page) => {
      await chooseSelect(page, "canvas.aspectRatio", "1:1");
      await page.waitForTimeout(300);
      return {
        aspect: await control(page, "canvas.aspectRatio").getByRole("combobox").first().getAttribute("title"),
        height: await control(page, "canvas.size.height").locator("input").first().inputValue(),
        width: await control(page, "canvas.size.width").locator("input").first().inputValue(),
      };
    }, viewportClip);
    await run("render-scale-1", 19, async (page) => {
      await setRange(page, "canvas.renderScale", 1);
    });
    saveJson(side, "modes.json", out);
  },

  // --- exports, read back through URL.createObjectURL --------------------------
  async exports(browser, side) {
    const out = {};
    const exportOnce = async (page, name) => {
      const before = await page.evaluate(() => window.__tc.anchors.length);
      const button = page.locator("[data-toolcraft-section-actions] button").first();
      const label = (await button.innerText()).trim();
      const started = Date.now();
      await button.click();
      await page.waitForFunction((count) => window.__tc.anchors.length > count, before, { timeout: 120000 });
      const artifact = await page.evaluate(async () => {
        const anchor = window.__tc.anchors.at(-1);
        const entry = window.__tc.blobs.find((candidate) => candidate.url === anchor.href);
        const bytes = new Uint8Array(await entry.blob.arrayBuffer());
        let binary = "";
        for (let index = 0; index < bytes.length; index += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
        }
        return { base64: btoa(binary), fileName: anchor.download, size: entry.size, type: entry.type };
      });
      const extension = path.extname(artifact.fileName) || ".bin";
      save(side, `exports/${name}${extension}`, Buffer.from(artifact.base64, "base64"));
      out[name] = {
        buttonLabel: label,
        fileName: artifact.fileName,
        mime: artifact.type,
        ms: Date.now() - started,
        size: artifact.size,
      };
    };
    const run = async (name, apply) => {
      const { context, logs, page } = await open(browser, side);
      try {
        await apply(page);
        await page.waitForTimeout(300);
        await exportOnce(page, name);
        out[name].alerts = await page.evaluate(() => window.__tc.alerts);
      } catch (error) {
        out[name] = { error: String(error).slice(0, 400), logs };
      }
      await context.close();
    };
    await run("png-4k-default", async () => {});
    await run("png-2k-default", async (page) => {
      await chooseSelect(page, "export.image.resolution", "2K");
    });
    await run("jpg-2k-default", async (page) => {
      await chooseSelect(page, "export.image.format", "JPG");
      await chooseSelect(page, "export.image.resolution", "2K");
    });
    await run("png-2k-background-off", async (page) => {
      await chooseSelect(page, "export.image.resolution", "2K");
      await setSwitch(page, "export.includeBackground", false);
    });
    await run("png-2k-colors-crt", async (page) => {
      await chooseSelect(page, "export.image.resolution", "2K");
      await STATES["colors-crt"](page);
    });
    await run("png-2k-bands", async (page) => {
      await chooseSelect(page, "export.image.resolution", "2K");
      await STATES.bands(page);
    });
    await run("png-2k-infinity", async (page) => {
      await chooseSelect(page, "export.image.resolution", "2K");
      await setSwitch(page, "canvas.infinity", true);
    });
    await run("png-2k-aspect-1-1", async (page) => {
      await chooseSelect(page, "export.image.resolution", "2K");
      await chooseSelect(page, "canvas.aspectRatio", "1:1");
    });
    saveJson(side, "exports.json", out);
  },

  // --- settings files: export on each side ------------------------------------
  async settingsExport(browser, side) {
    const { context, page } = await open(browser, side);
    await STATES.bands(page);
    await setColor(page, "Lines", "#FFCC00");
    await setSwitch(page, "globe.outline", false);
    await chooseSelect(page, "export.image.resolution", "2K");
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: "Export Settings" }).click();
    await page.waitForFunction(() => window.__tc.anchors.length > 0);
    const file = await page.evaluate(async () => {
      const anchor = window.__tc.anchors.at(-1);
      const entry = window.__tc.blobs.find((candidate) => candidate.url === anchor.href);
      return { fileName: anchor.download, text: await entry.blob.text(), type: entry.type };
    });
    save(side, "settings/exported.json", file.text);
    saveJson(side, "settings/export-meta.json", { fileName: file.fileName, mime: file.type });
    await context.close();
  },

  // --- settings files: import own, the other side's, and the product preset ----
  async settingsImport(browser, side) {
    const other = side === "original" ? "rebuilt" : "original";
    const files = {
      "landing-preset": path.join(__dirname, "fixtures", "landing-preset.json"),
      other: path.join(OUT, other, "settings", "exported.json"),
      own: path.join(OUT, side, "settings", "exported.json"),
    };
    const out = {};
    const readValues = async (page) => {
      const panel = await snapshotPanel(page);
      return Object.fromEntries(
        panel.sections.flatMap((section) =>
          section.controls.map((item) => [item.target, item.value]),
        ),
      );
    };
    for (const [name, file] of Object.entries(files)) {
      const { context, logs, page } = await open(browser, side);
      const before = await readValues(page);
      const poseBefore = (await readCanvasState(page)).gizmo?.pose;
      await page.getByRole("button", { name: "Import Settings" }).click();
      await page.waitForFunction(() => window.__tc.fileInputs.length > 0);
      const text = fs.readFileSync(file, "utf8");
      await page.evaluate(
        ({ fileName, source }) => {
          const input = window.__tc.fileInputs.at(-1);
          const transfer = new DataTransfer();
          transfer.items.add(new File([source], fileName, { type: "application/json" }));
          input.files = transfer.files;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        },
        { fileName: path.basename(file), source: text },
      );
      await page.waitForTimeout(1200);
      const after = await readValues(page);
      const changed = Object.fromEntries(
        Object.keys(after)
          .filter((key) => JSON.stringify(after[key]) !== JSON.stringify(before[key]))
          .map((key) => [key, { after: after[key], before: before[key] }]),
      );
      out[name] = {
        alerts: await page.evaluate(() => window.__tc.alerts),
        changed,
        consoleErrors: logs.filter((line) => line.startsWith("error")),
        poseAfter: (await readCanvasState(page)).gizmo?.pose,
        poseBefore,
      };
      await context.close();
    }
    saveJson(side, "settings/import.json", out);
  },

  // --- product interaction: orbit drag, Lock rotation, canvas pan --------------
  async interaction(browser, side) {
    const out = {};
    const drag = async (page, from, delta, { steps = 12, space = false } = {}) => {
      if (space) await page.keyboard.down("Space");
      await page.mouse.move(from[0], from[1]);
      await page.mouse.down();
      for (let step = 1; step <= steps; step += 1) {
        await page.mouse.move(from[0] + (delta[0] * step) / steps, from[1] + (delta[1] * step) / steps);
        await page.waitForTimeout(30);
      }
      await page.mouse.up();
      if (space) await page.keyboard.up("Space");
      await page.waitForTimeout(400);
    };
    {
      const { context, page } = await open(browser, side);
      out.initial = await readCanvasState(page);
      await drag(page, [1350, 650], [180, 90]);
      out.afterOrbitDrag = await readCanvasState(page);
      await page.keyboard.press("Control+z");
      await page.waitForTimeout(300);
      out.afterUndo = await readCanvasState(page);
      await context.close();
    }
    {
      const { context, page } = await open(browser, side);
      const lock = control(page, "canvas.rotationLocked");
      out.lockRotationPresent = (await lock.count()) > 0;
      if (out.lockRotationPresent) {
        await setSwitch(page, "canvas.rotationLocked", true);
        await page.waitForTimeout(300);
        out.lockedBefore = await readCanvasState(page);
        await drag(page, [1350, 650], [180, 90]);
        out.lockedAfterOrbitDrag = await readCanvasState(page);
        await setSwitch(page, "canvas.rotationLocked", false);
        await drag(page, [1350, 650], [180, 90]);
        out.unlockedAfterOrbitDrag = await readCanvasState(page);
      }
      await context.close();
    }
    {
      const { context, page } = await open(browser, side);
      await drag(page, [120, 200], [150, 80]);
      out.afterPlainDragOnEmptyCanvas = await readCanvasState(page);
      await drag(page, [120, 200], [150, 80], { space: true });
      out.afterSpaceDragOnEmptyCanvas = await readCanvasState(page);
      await page.mouse.move(1350, 650);
      await page.keyboard.down("Control");
      await page.mouse.wheel(0, -300);
      await page.keyboard.up("Control");
      await page.waitForTimeout(500);
      out.afterCtrlWheel = await readCanvasState(page);
      await context.close();
    }
    saveJson(side, "interaction.json", out);
  },

  // --- viewport rules the runtime owns: mode switch, zoom buttons, reset, gizmo --
  async viewport(browser, side) {
    const out = {};
    const drag = async (page, from, delta, { space = false } = {}) => {
      if (space) await page.keyboard.down("Space");
      await page.mouse.move(from[0], from[1]);
      await page.mouse.down();
      for (let step = 1; step <= 10; step += 1) {
        await page.mouse.move(from[0] + (delta[0] * step) / 10, from[1] + (delta[1] * step) / 10);
        await page.waitForTimeout(30);
      }
      await page.mouse.up();
      if (space) await page.keyboard.up("Space");
      await page.waitForTimeout(400);
    };
    const panBothWays = async (page) => {
      // The old runtime pans on a plain drag, the latest one only with Space held.
      await drag(page, [120, 200], [150, 80]);
      await drag(page, [120, 200], [150, 80], { space: true });
    };
    const view = async (page) => {
      const state = await readCanvasState(page);
      return { mode: state.mode, offset: state.offset, pose: state.gizmo?.pose, zoom: state.zoom };
    };
    {
      const { context, page } = await open(browser, side);
      await setSwitch(page, "canvas.infinity", true);
      await panBothWays(page);
      out.infinityPanned = await view(page);
      await setSwitch(page, "canvas.infinity", false);
      await page.waitForTimeout(400);
      out.afterInfinityOff = await view(page);
      await context.close();
    }
    {
      const { context, page } = await open(browser, side);
      await panBothWays(page);
      out.finitePanned = await view(page);
      await page.getByRole("button", { name: "Zoom in", exact: true }).click();
      await page.waitForTimeout(400);
      out.afterZoomInButton = await view(page);
      await page.getByRole("button", { name: "Center canvas", exact: true }).click();
      await page.waitForTimeout(400);
      out.afterCenterCanvas = await view(page);
      await context.close();
    }
    {
      const { context, page } = await open(browser, side);
      await setSwitch(page, "canvas.infinity", true);
      await panBothWays(page);
      await setRange(page, "globe.latitudeCount", 12);
      out.beforeReset = await view(page);
      await page.getByRole("button", { name: "Reset controls" }).click();
      await page.waitForTimeout(600);
      out.afterResetControls = await view(page);
      await context.close();
    }
    {
      const { context, page } = await open(browser, side);
      out.gizmoInitial = await view(page);
      await drag(page, [1350, 650], [180, 90]);
      out.gizmoAfterOrbit = await view(page);
      const gizmo = page.locator("canvas[data-toolcraft-orientation-pose]");
      const box = await gizmo.boundingBox();
      await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(500);
      out.gizmoAfterDoubleClick = await view(page);
      await context.close();
    }
    saveJson(side, "viewport.json", out);
  },

  // --- workspace persistence ---------------------------------------------------
  async persistence(browser, side) {
    const { context, page } = await open(browser, side);
    await setRange(page, "globe.latitudeCount", 12);
    await setSwitch(page, "globe.outline", false);
    await page.waitForTimeout(1500);
    const stored = await page.evaluate(() =>
      Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])),
    );
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(1200);
    const panel = await snapshotPanel(page);
    const values = Object.fromEntries(
      panel.sections.flatMap((section) => section.controls.map((item) => [item.target, item.value])),
    );
    await page.getByRole("button", { name: "Reset controls" }).click();
    await page.waitForTimeout(600);
    const afterReset = await snapshotPanel(page);
    const resetValues = Object.fromEntries(
      afterReset.sections.flatMap((section) => section.controls.map((item) => [item.target, item.value])),
    );
    saveJson(side, "persistence.json", {
      afterReload: { "globe.latitudeCount": values["globe.latitudeCount"], "globe.outline": values["globe.outline"] },
      afterReset: { "globe.latitudeCount": resetValues["globe.latitudeCount"], "globe.outline": resetValues["globe.outline"] },
      storedKeys: Object.keys(stored),
      storedShape: Object.fromEntries(
        Object.entries(stored).map(([key, value]) => {
          try {
            const parsed = JSON.parse(value);
            return [key, typeof parsed === "object" && parsed !== null ? { keys: Object.keys(parsed), version: parsed.version ?? null } : parsed];
          } catch {
            return [key, value];
          }
        }),
      ),
    });
    await context.close();
  },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const names = ONLY.length > 0 ? ONLY : Object.keys(scenarios);
  for (const name of names) {
    for (const side of Object.keys(SIDES)) {
      const started = Date.now();
      try {
        await scenarios[name](browser, side);
        console.log(`${name} ${side} ok ${Date.now() - started}ms`);
      } catch (error) {
        console.log(`${name} ${side} FAILED ${String(error).slice(0, 600)}`);
        note(side, `${name}Error`, String(error).slice(0, 600));
      }
    }
  }
  await browser.close();
  const resultsFile = path.join(OUT, "driver-notes.json");
  const previous = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, "utf8")) : {};
  fs.writeFileSync(resultsFile, JSON.stringify({ ...previous, ...results }, null, 2));
})();
````

### `compare-analyze.py`

````python
#!/usr/bin/env python3
"""Compares what compare-driver.cjs recorded for the original and the rebuilt app.

    python3 compare-analyze.py <rawDir> <outDir>

Writes <outDir>/results.json plus side-by-side pictures (original | rebuilt | difference).
Every number in the report comes from this file's output.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

RAW = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None

# Background colour each still was taken with (None: Background switched off).
STILL_BACKGROUND = {
    "defaults": (0, 0, 0),
    "grid": (0, 0, 0),
    "bands": (0, 0, 0),
    "colors-crt": (0x20, 0x30, 0x50),
    "timing": (0, 0, 0),
    "background-off": None,
    "background-off-colored": None,
    "infinity": (0, 0, 0),
    "infinity-background-off": None,
    "infinity-colored": (0x20, 0x30, 0x50),
    "typed-width-1280": (0, 0, 0),
    "typed-height-720": (0, 0, 0),
    "aspect-1-1": (0, 0, 0),
    "render-scale-1": (0, 0, 0),
}


def load(side, rel):
    path = os.path.join(RAW, side, rel)
    return json.load(open(path)) if os.path.exists(path) else None


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def rgba(path):
    return np.asarray(Image.open(path).convert("RGBA"), dtype=np.int16)


def over(image, background):
    """Source-over of non-premultiplied RGBA on an opaque colour, 8-bit rounding."""
    alpha = image[..., 3:4].astype(np.float64) / 255.0
    base = np.array(background, dtype=np.float64).reshape(1, 1, 3)
    return np.rint(image[..., :3] * alpha + base * (1.0 - alpha)).astype(np.int16)


def diff_stats(a, b):
    if a.shape != b.shape:
        return {"sameShape": False, "shapeA": list(a.shape), "shapeB": list(b.shape)}
    delta = np.abs(a - b)
    per_pixel = delta.max(axis=-1)
    total = per_pixel.size
    return {
        "sameShape": True,
        "identical": bool(per_pixel.max() == 0),
        "pixels": int(total),
        "differingPixels": int((per_pixel > 0).sum()),
        "differingPixelsOver2": int((per_pixel > 2).sum()),
        "differingPixelsOver16": int((per_pixel > 16).sum()),
        "maxChannelDelta": int(per_pixel.max()),
        "meanAbsDelta": float(delta.mean()),
    }


def alpha_stats(image):
    alpha = image[..., 3]
    total = alpha.size
    return {
        "opaqueFraction": float((alpha == 255).sum() / total),
        "transparentFraction": float((alpha == 0).sum() / total),
        "partialFraction": float(((alpha > 0) & (alpha < 255)).sum() / total),
    }


def checker(shape, cell=24):
    height, width = shape[:2]
    ys, xs = np.mgrid[0:height, 0:width]
    tone = np.where(((ys // cell) + (xs // cell)) % 2 == 0, 200, 150)
    return np.stack([tone, tone, tone], axis=-1)


def flatten_for_picture(image):
    alpha = image[..., 3:4].astype(np.float64) / 255.0
    return np.rint(image[..., :3] * alpha + checker(image.shape) * (1.0 - alpha)).astype(np.uint8)


def side_by_side(name, original, rebuilt, comparable=None, width=900):
    """original | rebuilt | amplified difference. Transparent pixels show a checkerboard."""
    panels = [("original", flatten_for_picture(original)), ("rebuilt", flatten_for_picture(rebuilt))]
    if comparable is not None and comparable[0].shape == comparable[1].shape:
        delta = np.abs(comparable[0] - comparable[1]).max(axis=-1)
        heat = np.zeros(delta.shape + (3,), dtype=np.uint8)
        heat[..., 0] = np.clip(delta * 8, 0, 255)
        heat[..., 1] = np.clip((delta > 0) * 60, 0, 255)
        panels.append(("difference x8", heat))
    tiles = []
    for label, array in panels:
        picture = Image.fromarray(array.astype(np.uint8), "RGB")
        scale = width / picture.width
        picture = picture.resize((width, max(1, round(picture.height * scale))), Image.LANCZOS)
        framed = Image.new("RGB", (picture.width, picture.height + 22), (24, 24, 24))
        framed.paste(picture, (0, 22))
        ImageDraw.Draw(framed).text((6, 5), label, fill=(235, 235, 235))
        tiles.append(framed)
    height = max(tile.height for tile in tiles)
    sheet = Image.new("RGB", (sum(tile.width for tile in tiles) + 8 * (len(tiles) - 1), height), (60, 60, 60))
    x = 0
    for tile in tiles:
        sheet.paste(tile, (x, 0))
        x += tile.width + 8
    target = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(target), exist_ok=True)
    sheet.save(target, quality=86, optimize=True)
    return name


results = {"stills": {}, "screens": {}, "exports": {}}

# --- scene stills: canvas backing pixels ------------------------------------------------------
still_dir = os.path.join(RAW, "original", "stills")
for file_name in sorted(os.listdir(still_dir)) if os.path.isdir(still_dir) else []:
    key = file_name[:-4]
    state = key.rsplit("-", 1)[0]
    a_path = os.path.join(RAW, "original", "stills", file_name)
    b_path = os.path.join(RAW, "rebuilt", "stills", file_name)
    if not os.path.exists(b_path):
        results["stills"][key] = {"error": "missing on the rebuilt side"}
        continue
    a, b = rgba(a_path), rgba(b_path)
    entry = {
        "backing": {"original": [a.shape[1], a.shape[0]], "rebuilt": [b.shape[1], b.shape[0]]},
        "sha256": {"original": sha(a_path), "rebuilt": sha(b_path)},
        "alpha": {"original": alpha_stats(a), "rebuilt": alpha_stats(b)},
        "raw": diff_stats(a, b),
    }
    background = STILL_BACKGROUND.get(state, (0, 0, 0))
    comparable = None
    if a.shape == b.shape:
        if background is not None:
            flat_a, flat_b = over(a, background), over(b, background)
            entry["overBackground"] = {"color": list(background), **diff_stats(flat_a, flat_b)}
            comparable = (flat_a, flat_b)
        else:
            comparable = (a, b)
        # where the rebuilt canvas has ink, do the two agree?
        ink = b[..., 3] == 255
        if ink.any():
            delta = np.abs(a[..., :3] - b[..., :3]).max(axis=-1)[ink]
            entry["whereRebuiltIsOpaque"] = {
                "pixels": int(ink.sum()),
                "differingPixels": int((delta > 0).sum()),
                "maxChannelDelta": int(delta.max()),
            }
    entry["picture"] = side_by_side(f"stills/{key}.jpg", a, b, comparable)
    results["stills"][key] = entry

# --- screenshots of what the page composites ----------------------------------------------------
screen_dir = os.path.join(RAW, "original", "screens")
for file_name in sorted(os.listdir(screen_dir)) if os.path.isdir(screen_dir) else []:
    key = file_name[:-4]
    a_path = os.path.join(RAW, "original", "screens", file_name)
    b_path = os.path.join(RAW, "rebuilt", "screens", file_name)
    if not os.path.exists(b_path):
        results["screens"][key] = {"error": "missing on the rebuilt side"}
        continue
    a, b = rgba(a_path), rgba(b_path)
    entry = {
        "size": {"original": [a.shape[1], a.shape[0]], "rebuilt": [b.shape[1], b.shape[0]]},
        "diff": diff_stats(a[..., :3], b[..., :3]),
    }
    entry["picture"] = side_by_side(
        f"screens/{key}.jpg", a, b, (a[..., :3], b[..., :3]) if a.shape == b.shape else None
    )
    results["screens"][key] = entry

# --- exported artifacts, decoded ------------------------------------------------------------------
meta = {side: load(side, "exports.json") or {} for side in ("original", "rebuilt")}
export_dir = os.path.join(RAW, "original", "exports")
for file_name in sorted(os.listdir(export_dir)) if os.path.isdir(export_dir) else []:
    key = os.path.splitext(file_name)[0]
    a_path = os.path.join(RAW, "original", "exports", file_name)
    b_path = os.path.join(RAW, "rebuilt", "exports", file_name)
    entry = {"meta": {side: meta[side].get(key) for side in meta}}
    if not os.path.exists(b_path):
        entry["error"] = "missing on the rebuilt side (see meta)"
        results["exports"][key] = entry
        continue
    image_a, image_b = Image.open(a_path), Image.open(b_path)
    entry["decoded"] = {
        "original": {"format": image_a.format, "mode": image_a.mode, "size": list(image_a.size)},
        "rebuilt": {"format": image_b.format, "mode": image_b.mode, "size": list(image_b.size)},
    }
    entry["bytesIdentical"] = sha(a_path) == sha(b_path)
    a, b = rgba(a_path), rgba(b_path)
    entry["alpha"] = {"original": alpha_stats(a), "rebuilt": alpha_stats(b)}
    entry["diff"] = diff_stats(a, b)
    if a.shape == b.shape:
        opaque = (a[..., 3] == 255) & (b[..., 3] == 255)
        if opaque.any():
            delta = np.abs(a[..., :3] - b[..., :3]).max(axis=-1)[opaque]
            entry["whereBothOpaque"] = {
                "pixels": int(opaque.sum()),
                "differingPixels": int((delta > 0).sum()),
                "maxChannelDelta": int(delta.max()),
            }
    entry["picture"] = side_by_side(f"exports/{key}.jpg", a, b, (a, b) if a.shape == b.shape else None)
    results["exports"][key] = entry
for key in sorted(set(meta["original"]) | set(meta["rebuilt"])):
    results["exports"].setdefault(key, {"meta": {side: meta[side].get(key) for side in meta}})

# --- everything recorded as JSON ----------------------------------------------------------------------
for name in ("panel", "stills", "modes", "interaction", "viewport", "persistence"):
    results[f"{name}Raw"] = {side: load(side, f"{name}.json") for side in ("original", "rebuilt")}
results["settings"] = {
    side: {
        "exportMeta": load(side, "settings/export-meta.json"),
        "exported": load(side, "settings/exported.json"),
        "import": load(side, "settings/import.json"),
    }
    for side in ("original", "rebuilt")
}
notes = os.path.join(RAW, "driver-notes.json")
results["driverNotes"] = json.load(open(notes)) if os.path.exists(notes) else {}

json.dump(results, open(os.path.join(OUT, "results.json"), "w"), indent=1)
print("stills", len(results["stills"]), "screens", len(results["screens"]), "exports", len(results["exports"]))
````

### `compare-panel.py`

````python
#!/usr/bin/env python3
"""Control-by-control comparison of the settings panel.

    python3 compare-panel.py <schema-original.json> <schema-rebuilt.json> <rawDir> <outDir>

The resolved schema (dump-schema.ts) is the source for label, type, default,
range, step, unit, options and condition; the DOM snapshot (compare-driver.cjs,
scenario "panel") says what the page really shows and in which order.
"""
import json
import os
import sys

schema_paths = {"original": sys.argv[1], "rebuilt": sys.argv[2]}
RAW, OUT = sys.argv[3], sys.argv[4]
os.makedirs(OUT, exist_ok=True)
SIDES = ("original", "rebuilt")
schema = {side: json.load(open(path)) for side, path in schema_paths.items()}
dom = {side: json.load(open(os.path.join(RAW, side, "panel.json"))) for side in SIDES}


def condition(control):
    applicability = control.get("applicability") or {}
    if applicability.get("mode") != "conditional":
        return "always"
    parts = []
    for predicate in applicability.get("all", []):
        operator = next(key for key in predicate if key != "target")
        parts.append(f"{predicate['target']} {operator} {json.dumps(predicate[operator])}")
    return " and ".join(parts)


def describe(control, section):
    fields = {
        "section": section.get("id"),
        "sectionTitle": section.get("title"),
        "label": control.get("label"),
        "type": control.get("type"),
        "variant": control.get("variant"),
        "default": control.get("defaultValue"),
        "min": control.get("min"),
        "max": control.get("max"),
        "step": control.get("step"),
        "unit": control.get("unit"),
        "options": [option.get("label") for option in control.get("options", [])] or None,
        "optionValues": [option.get("value") for option in control.get("options", [])] or None,
        "actions": [
            {key: action.get(key) for key in ("label", "value", "role", "icon") if key in action}
            for action in control.get("actions", [])
        ]
        or None,
        "condition": condition(control),
        "description": control.get("description"),
        "keyframeable": control.get("keyframeable"),
    }
    return fields


by_side = {}
order = {}
for side in SIDES:
    by_side[side] = {}
    order[side] = []
    for section in schema[side]["panels"]["sections"]:
        for control in section["controls"].values():
            by_side[side][control["target"]] = describe(control, section)
            order[side].append(control["target"])

shown = {
    side: {
        item["target"]: {**item, "section": section["id"], "sectionTitle": section["title"]}
        for section in dom[side]["base"]["sections"]
        for item in section["controls"]
    }
    for side in SIDES
}

targets = list(order["rebuilt"])
for target in order["original"]:
    if target not in targets:
        targets.append(target)

COMPARED = ("section", "sectionTitle", "label", "type", "variant", "default", "min", "max", "step", "unit", "options", "actions", "condition", "description", "keyframeable")
rows = []
for target in targets:
    a, b = by_side["original"].get(target), by_side["rebuilt"].get(target)
    row = {"target": target, "original": a, "rebuilt": b, "shown": {side: shown[side].get(target) for side in SIDES}}
    if a is None:
        row["difference"] = ["only on the rebuilt side"]
    elif b is None:
        row["difference"] = ["only in the original"]
    else:
        row["difference"] = [
            f"{field}: {json.dumps(a[field])} -> {json.dumps(b[field])}" for field in COMPARED if a[field] != b[field]
        ]
    da, db = shown["original"].get(target), shown["rebuilt"].get(target)
    if da and db:
        for field in ("label", "kind", "value", "min", "max", "shown", "hasHelp"):
            if da.get(field) != db.get(field):
                row["difference"].append(f"shown {field}: {json.dumps(da.get(field))} -> {json.dumps(db.get(field))}")
    rows.append(row)

sections = {
    side: [
        {
            "id": section["id"],
            "title": section["title"],
            "hasCollapse": section["hasCollapse"],
            "hasReset": section["hasReset"],
            "sticky": section["sticky"],
            "controls": [item["target"] for item in section["controls"]],
        }
        for section in dom[side]["base"]["sections"]
    ]
    for side in SIDES
}
summary = {
    "identity": {side: schema[side]["identity"] for side in SIDES},
    "documentTitle": {side: dom[side]["meta"]["title"] for side in SIDES},
    "localStorageKeys": {side: dom[side]["meta"]["localStorageKeys"] for side in SIDES},
    "persistence": {side: schema[side]["persistence"] for side in SIDES},
    "settingsTransfer": {side: schema[side]["settingsTransfer"] for side in SIDES},
    "canvas": {side: schema[side]["canvas"] for side in SIDES},
    "toolbar": {side: dom[side]["toolbar"] for side in SIDES},
    "selectOptionsShown": {side: dom[side]["options"] for side in SIDES},
    "exportButtonLabel": {side: dom[side]["exportLabels"] for side in SIDES},
    "conditionsMeasured": {side: dom[side]["conditions"] for side in SIDES},
    "sectionsShown": sections,
    "controls": rows,
}
json.dump(summary, open(os.path.join(OUT, "panel-controls.json"), "w"), indent=1)


def cell(value):
    if value is None:
        return "—"
    if isinstance(value, bool):
        return "on" if value else "off"
    if isinstance(value, (dict, list)):
        return "`" + json.dumps(value, separators=(",", ":")) + "`"
    return str(value).replace("|", "\\|")


lines = ["# Panel, control by control", "",
         "Source: resolved schema of each side (`schema-original.json`, `schema-rebuilt.json`) plus what the page shows (`results.json` → `panelRaw`).",
         "A control missing on one side is marked; `Δ` lists every field that differs.", ""]
lines.append("## Sections as shown, in order")
lines.append("")
for side in SIDES:
    lines.append(f"**{side}**")
    lines.append("")
    lines.append("| # | section id | title shown | collapse | reset | controls |")
    lines.append("| - | - | - | - | - | - |")
    for index, section in enumerate(sections[side], start=1):
        lines.append(
            f"| {index} | `{section['id']}` | {cell(section['title'])} | {cell(section['hasCollapse'])} | {cell(section['hasReset'])} | {len(section['controls'])} |"
        )
    lines.append("")
lines.append("## Controls")
lines.append("")
lines.append("| target | side | section | label | type | default | min | max | step | unit | options / actions | condition | Δ |")
lines.append("| - | - | - | - | - | - | - | - | - | - | - | - | - |")
for row in rows:
    for side in SIDES:
        data = row[side]
        if data is None:
            lines.append(f"| `{row['target']}` | {side} | absent | | | | | | | | | | {'; '.join(row['difference']) if side == 'rebuilt' else ''} |")
            continue
        extra = data["options"] or ([action["label"] for action in data["actions"]] if data["actions"] else None)
        kind = data["type"] + (f" ({data['variant']})" if data.get("variant") else "")
        delta = "; ".join(row["difference"]) if side == "rebuilt" else ""
        lines.append(
            f"| `{row['target']}` | {side} | `{data['section']}` | {cell(data['label'])} | {kind} | {cell(data['default'])} | {cell(data['min'])} | {cell(data['max'])} | {cell(data['step'])} | {cell(data['unit'])} | {cell(extra)} | {cell(data['condition'])} | {delta if delta else ('same' if side == 'rebuilt' else '')} |"
        )
open(os.path.join(OUT, "panel-controls.md"), "w").write("\n".join(lines) + "\n")
print("controls:", len(rows), "with differences:", sum(1 for row in rows if row["difference"]))
for row in rows:
    if row["difference"]:
        print(" ", row["target"], "|", "; ".join(row["difference"])[:260])
````

### `dump-schema.ts`

````ts
// Dumps the resolved Toolcraft schema of the app in the current working directory.
import path from "node:path";
import { pathToFileURL } from "node:url";

const appRoot = process.cwd();
const { appSchema } = await import(
  /* @vite-ignore */ pathToFileURL(path.join(appRoot, "src/app/app-schema.ts")).href
);
const out = {
  identity: appSchema.identity,
  canvas: appSchema.canvas,
  toolbar: appSchema.toolbar,
  persistence: appSchema.persistence,
  settingsTransfer: appSchema.settingsTransfer,
  assembly: appSchema.assembly,
  modulePlan: appSchema.modulePlan
    ? {
        modules: appSchema.modulePlan.modules?.map((m: { id: string }) => m.id),
        capabilities: appSchema.modulePlan.capabilities?.map(
          (c: { capabilityId: string }) => c.capabilityId,
        ),
      }
    : undefined,
  panels: {
    timeline: appSchema.panels.timeline ?? null,
    layers: appSchema.panels.layers ?? null,
    controlsTitle: appSchema.panels.controls?.title,
    sections: appSchema.panels.controls?.sections,
  },
};
process.stdout.write(JSON.stringify(out, null, 2));
````

### `make-overlay.py`

````python
#!/usr/bin/env python3
"""Copies every file of the working rebuilt app that differs from, or is absent in,
starter/ into rebuilt/neon-globe/overlay/ (the product and nothing else)."""
import filecmp, os, shutil, sys
STARTER = "/home/user/toolcraft/starter"
WORK = sys.argv[1] if len(sys.argv) > 1 else "/home/user/work/rebuilt"
OVERLAY = "/home/user/toolcraft/rebuilt/neon-globe/overlay"
SKIP_DIRS = {"node_modules", "dist", "dist-embed", ".toolcraft", "test-results", "playwright-report", ".vite"}
SKIP_FILES = {"package-lock.json"}
if os.path.exists(OVERLAY):
    shutil.rmtree(OVERLAY)
copied = []
for root, dirs, files in os.walk(WORK):
    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
    for name in sorted(files):
        rel = os.path.relpath(os.path.join(root, name), WORK)
        if rel in SKIP_FILES:
            continue
        src = os.path.join(WORK, rel)
        base = os.path.join(STARTER, rel)
        if os.path.exists(base) and filecmp.cmp(src, base, shallow=False):
            continue
        dst = os.path.join(OVERLAY, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
        copied.append((rel, "replaces starter file" if os.path.exists(base) else "new"))
# starter files missing from the working app would have to be in removed.txt
missing = []
for root, dirs, files in os.walk(STARTER):
    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
    for name in files:
        rel = os.path.relpath(os.path.join(root, name), STARTER)
        if not os.path.exists(os.path.join(WORK, rel)):
            missing.append(rel)
print(len(copied), "overlay files;", sum(1 for _, k in copied if k != "new"), "replace a starter file")
for rel, kind in copied:
    if kind != "new":
        print("  REPLACES", rel)
print("starter files absent from the app (must be listed in removed.txt):", missing)
````

## Appendix B: drafts of report sections 1 and 2

Unfinished text, written before all results were in. Known corrections to make: the summary must say 32 product controls plus the two Image Export selects (not 34); the number of compared scene states must be counted from the final results (stills ran for 5 states and 9 canvas-mode states, two frames each); product e2e files are 7 byte-identical and 8 changed (not 9); the nine `test.setTimeout` calls sit in 7 spec files; `src/app/globe-*` is 18 source files (16 identical, 2 changed) plus one test.

````markdown
# neon-globe rebuilt on the latest Toolcraft toolkit

Repository commit `2aed6a0` (main). Original: `examples/neon-globe` as it is, with its own older toolkit copy. Rebuilt: `starter/` plus `rebuilt/neon-globe/overlay/`, assembled by `rebuilt/neon-globe/assemble.sh`.

Everything below is measured in this session (a cloud container, Linux, headless Chromium 1243 from Playwright 1.63). Where something was not run, section 5 says so.

## Result in one paragraph

The product moves to the latest toolkit without a toolkit edit and without a change to what it draws or to any of its controls. In all fourteen compared scene states the foreground pixels of the preview canvas equal the original's exactly, and every image export decodes to the same pixels as the original's. All 34 product controls keep label, type, default, range, step, unit, options and condition. What differs is owned by the runtime: who paints the background, the shape of the Settings block, two new runtime controls (Workspace, Lock rotation), settings files (version 3, another app id), canvas-size and navigation rules, and the identity. One difference is visible in the picture itself and needs the owner's decision: with a non-black Background colour and CRT above zero the old preview drew scanlines over the background, the new preview does not, while the exported image still has them (section 3.9).

Two facts about this app differ from the brief and were checked rather than assumed:

- **neon-globe has no Toolcraft timeline.** Its schema has no timeline in either version (`appSchema.panels.timeline` is undefined on both sides, `assembly.capabilities` has no `timeline.*`). The logo motion is an autonomous loop on `performance.now()` restarted by the `Run logos` action (worklog Iteration 14 records that decision). So there is no transport to pause; stills were made with a frozen page clock instead (section 3.1). No `timelineModule()` and no video export were added.
- **The renderer is Canvas 2D, not WebGL.** `three` is used for vector math only. `rendererTechnique.gpu` therefore does not apply, and the full source check does not overflow the stack; it reports 41 boundary findings instead (section 1.6).

## 1. What the product is made of, and every change made

### 1.1 Product and toolkit, split by the manifest

The split follows `protectedFiles` and `files` of each `src/toolcraft/.toolcraft-manifest.json`, not folders. In `examples/neon-globe` 1442 files are tracked: 685 toolkit files under `src/toolcraft`, 674 protected files, 83 unprotected. Of the 83 unprotected files:

| Group | Files | In the rebuilt app |
| - | - | - |
| Product source `src/app/globe-*.ts(x)`, `globe-renderer.module.css` (19) | renderer, model, projection, bands, dot grid, logo masks and animation, CRT pass, constants, controls | 17 byte-identical, 2 changed (1.3) |
| Product definition `src/app/app-schema.ts`, `app-composition.tsx` | schema and ports | changed (1.3) |
| Acceptance and performance data `app-acceptance-data.ts`, `app-crt-acceptance-data.ts`, `app-logo-acceptance-data.ts`, `app-motion-reference-data.ts`, `app-performance.ts` | | 3 changed, 2 byte-identical; 2 new modules split out (1.3) |
| Product unit tests in `src/app` (10) and `src/embed` (2 + 1 support) | | 12 byte-identical, `app-schema.test.ts` changed (1.4) |
| Motion reference studies `src/app/reference-studies/**` (2 contact sheets, 2 evidence files, 9.3 MB) | | byte-identical |
| Embed player `src/embed/**`, `examples/neon-globe/index.html`, `scripts/build-neon-globe.mjs`, `docs/website-integration.md` | standalone landing-page module, built by `npm run build:embed` | byte-identical |
| Product browser specs `e2e/product-landing-globe-*.ts` (13), `e2e/neon-globe-embed*.ts` (2), `e2e/app-controls.spec.ts` | | 7 byte-identical, 9 changed (1.5) |
| `docs/toolcraft/agent-worklog.md`, `docs/superpowers/**` (3) | history and plans | worklog: legacy text plus one entry (1.7); plans byte-identical |
| `vercel.json` | deployment under `/demos/neon-globe` | byte-identical |
| `package.json`, `package-lock.json`, `.gitignore` | | see 1.2 |
| `.agents/skills/*/SKILL.md` (6), `toolcraft-release.json`, `scripts/gallery-feature-catalog.json` | generator skill stubs and the accepted-gallery release contract of the old generation | not carried (1.2) |
| `e2e/app-kernel-benchmarks.ts`, `e2e/app-performance-path-adapters.ts`, `src/toolcraft/.toolcraft-manifest.json` | equal to the starter's, or toolkit | the starter's |

`rebuilt/neon-globe/overlay/` holds 111 files (11 MB): 52 are byte-identical to the example's product files, 19 differ from the example, 40 are new (2 product modules and the 38 files of the imported text journal). Nine overlay files replace a starter file of the same path: `.gitignore`, `package.json`, `docs/toolcraft/agent-worklog.md`, `e2e/app-controls.spec.ts`, `src/app/app-acceptance-data.ts`, `app-composition.tsx`, `app-performance.ts`, `app-schema.test.ts`, `app-schema.ts`. `removed.txt` is empty: the app deletes no starter file.

### 1.2 What was deliberately not carried, and why

| Not carried | Reason |
| - | - |
| `examples/neon-globe/src/toolcraft/**` and every file in its `protectedFiles` (old `AGENTS.md`, docs, scripts, e2e harness, configs, `src/app/acceptance/**`, `app-acceptance.*` meta-tests) | the old toolkit copy; the task forbids carrying any of it |
| `src/app/app-identity.ts` (`neon-globe-2` / "Neon Globe 2"), `index.html` (title "Neon Globe 2") | protected in the starter's manifest; `starter/docs/toolcraft/core/runtime-boundary.md` ("`src/app/app-identity.ts` is generator-owned and protected… A different generated identity requires fresh generation"). The rebuilt app is `toolcraft` / "Toolcraft" |
| `toolcraft-release.json`, `scripts/gallery-workflow/**`, `scripts/gallery-feature-catalog.json`, `docs/toolcraft/gallery-workflow.md`, the gallery `AGENTS.md` | the accepted-gallery workflow of the old generation. The release file is signed over hashes of the old `AGENTS.md` and gallery scripts and cannot be valid for another toolkit. The starter's `test:feature` and `verify:delivery` replace the gallery scripts (the starter's manifest protects those two script commands) |
| `.agents/skills/*` | generator-installed workflow skill stubs; neither product nor part of the starter |
| `package-lock.json` | the starter ships none. The rebuilt app installs with the versions npm resolves today (1.8) |
| package `cmdk` | used only by the old toolkit's `command.tsx` |

`package.json` is the starter's plus the product's two scripts `build:embed` and `test:embed`; no product package is missing from the starter (the dependency lists differ only by `cmdk`, old toolkit, and `@emotion/is-prop-valid`, new toolkit). The package name stays the starter's `toolcraft`. `.gitignore` is the starter's plus `dist-embed`, the output folder of the product's embed build.

### 1.3 Product source changes, grouped by cause

**A. The product API.** `starter/src/toolcraft/runtime/schema/product-base.ts`, `product-base-validation.ts`; `starter/docs/toolcraft/schema-reference.md` ("Runtime Shape"), `assembly-workflow.md` ("Runtime Path"), `AGENTS.md` ("Quick Entry Contract" 1).

- `src/app/app-schema.ts`: the flat `defineToolcraft({ canvas, identity, panels, toolbar })` became `defineToolcraft({ defaults: appDefaults, base: { canvas, identity, panels, toolbar }, modules: [spatialViewModule(), imageExportModule()] })`. `appDefaults` is the starter's own `src/app/app-defaults.json` (`null`, unchanged): the example had no saved defaults file, its defaults are the schema `defaultValue`s. Canvas (1920×1080, `editable-output`, `renderScale: true`, `upload: false`), toolbar and the eight product sections are unchanged, key for key.
- The authored `Image Export` section (`export.image.format` PNG/JPG default `png`, `export.image.resolution` 2K/4K/8K default `4k`) and the authored `Export` section with the `export-image` action were deleted. `imageExportModule()` contributes both (`starter/src/toolcraft/runtime/modules/built-ins/image-export/image-export-module.ts`) with the same labels, options and defaults; `schema-reference.md` ("Export And Actions"). The resolved section id changes from `image-export` to `runtime.image-export`.
- `spatialViewModule()` is declared because the app has an `orientationGizmo` (`globe.orientation`); `module-authoring.md` ("Existing owners": spatial-view supplies the orientation-gizmo layer).
- No `timelineModule`, `mediaSourceModule` or `videoExportModule`: the app has no timeline, no upload (`canvas.upload: false`) and no video export.
- `src/app/app-composition.tsx`: the hand-written `ToolcraftAppComposition` object became `composeToolcraftApp(appSchema, { actions: { onPanelAction }, renderer: { pipelineRegistration }, scene: { canvasContent, rasterFrameRenderer, sceneBoundsProvider } })`; `decision-contract.md` ("product modules must not author `ToolcraftAppComposition`"), `starter/src/toolcraft/runtime/react/app-shell/compose-toolcraft-app.tsx`. Same values, new port names (`exportRenderer` → `scene.rasterFrameRenderer`, `rendererPipelineRegistration` → `renderer.pipelineRegistration`).

**B. The runtime paints the background.** `core/runtime-boundary.md` ("Runtime owns both finite and Infinity background surfaces; product renderers draw a transparent foreground"), `core/setup-export.md` ("Background"). The helper `shouldIncludeToolcraftPreviewBackground` no longer exists in the toolkit.

- `src/app/globe-renderer.tsx`: the preview no longer passes `includeBackground` to `drawGlobeFrame`, so the preview canvas is a transparent foreground. The whole-state selector that existed only to feed that helper was removed. Nothing else in the renderer changed; `globe-frame.ts` keeps its `includeBackground` option because the embed player (no runtime) still paints its own background.

**C. Scene bounds per pass.** `core/runtime-boundary.md` ("Intermediate Output Bounds": every source/intermediate/preview pass of an `editable-output` product declares `sceneBounds`), `starter/src/app/acceptance/infinity-overflow.ts`.

- `src/app/globe-renderer-pipeline.ts`: `sceneBounds: { kind: "intrinsic", reason }` on `globe-geometry`, `globe-logo-loop-state` and `globe-raster`. The scene is the fixed 1920×1080 frame of `globeSceneBoundsProvider`; the sphere uses 36 % of the short edge and bands at the maximum 24 % distance stay inside it. The export pass is exempt.

**D. Acceptance declarations.** `starter/src/app/acceptance/types.ts`, `browser-proof.ts`, `control-selector-inventory.ts`; `AGENTS.md` (Quick Entry Contract 6; "Each browser acceptance row declares the exact browser descriptor `{ file, testName, budget }`").

- 28 acceptance rows: `browser: true` + `browserTestName` became `browser: { budget, file, testName }` with the same test names. `budget` is `extended-io` for the five rows with export or persistence evidence, `standard` otherwise (the validator refuses `extended-io` without such evidence). A small product helper, `src/app/app-browser-proof.ts`, builds the descriptor.
- `canvasHandle.exportCleanTestName` was dropped from the orientation row (the field no longer exists).
- Every inventory entry got `finiteSelectors`. Classified as `parameter`: `export.includeBackground`, `globe.latitudeCount` (a discrete slider), `globe.outline`, `export.image.format`, `export.image.resolution`. The product keeps Background inclusion and Background colour as two entities, so the switch cannot be a `branch` over the colour (a branch may only affect targets of its own entity).
- The Image Export inventory entry uses the module's section id `runtime.image-export`.
- The inventory moved to a new module `src/app/app-control-inventory.ts` (re-exported from `app-acceptance-data.ts`), the way the starter's own fixture app does it (`starter/e2e/fixtures/vgpu-physical-feedback/src/app/app-control-inventory.ts`). With the longer declarations the file would otherwise exceed the 700-line budget of `check-toolcraft-code-health.mjs` (it was 689 lines in the example).

Already present in this generation and therefore unchanged: `referenceInputs`, `exportIntent.svg`, `selectionScope`, `renderScaleCoverage`, and the performance model (`app-performance.ts` is byte-identical: `canvas-2d`, an `export-long-edge` dimension for `export.image.resolution`).

### 1.4 The product's own schema test

`src/app/app-schema.test.ts` in the example is not the old starter's template test. It is 8.6 KB of assertions about the globe product (canvas size, every control's range and default, readiness, inventory order, performance dimensions), and other product files rely on nothing in the starter's neutral test. It is therefore kept as a product test and replaces the starter's neutral file of the same name, instead of being deleted as point 1 of the brief suggests for the other apps. Four assertions described toolkit-owned facts and were updated to what the latest toolkit resolves:

| Assertion | Was | Now |
| - | - | - |
| first runtime sections | `sections[0].title === "Setup"` | `sections[0].id === "runtime.defaults"`, `sections[1].title === "Settings"` |
| Image Export section | found by id `image-export` | `runtime.image-export` |
| inventory ids | `…, "image-export"` | `…, "runtime.image-export"` |
| persistence row | `browser: true` | `browser: { budget: "extended-io", file: "e2e/product-landing-globe-persistence.spec.ts" }` |

All product assertions (ranges, defaults, labels, section order, dimensions, persistence slices `canvas, panels, values`) pass unchanged.

### 1.5 Product browser specs

The latest product test entry (`starter/e2e/toolcraft-product-test.ts`) exports only `test(title, callback)`; the time budget comes from the acceptance descriptor (30 s `standard`, 120 s `extended-io`; `AGENTS.md`: "product code cannot set arbitrary timeouts"). Changes:

- nine `test.setTimeout(…)` calls removed (eight product specs and the embed spec; the old values were 90–300 s);
- `product-landing-globe-background.spec.ts`: the `target` option removed from `expectToolcraftBackgroundOutputSemantics` (the helper now derives it from the target-scoped action);
- `product-landing-globe-runtime.spec.ts`: the Infinity export evidence call passes `decodedPixelHash` and `expectedSize: { finite, infinite }` (new signature in `e2e/browser-infinity-artifact-parity.ts`).

With these the product specs type-check against the latest harness (three remaining TypeScript complaints are browser-side `import("/src/…")` URLs in the embed specs and exist in the original too). **They were not executed** (section 5).

### 1.6 Checks that the product does not pass on the latest toolkit, reported and left alone

- `node scripts/check-toolcraft-integrity.mjs` (full) and `node scripts/check-toolcraft-code-health.mjs` fail on the product source boundary with the same 41 findings in 6 files: `src/embed/globe-player.ts` 16 (imperative DOM of the standalone player), `globe-band-renderer.ts` 10, `globe-projection.ts` 10, `globe-frame.ts` 3 ("lib.dom capability cannot be erased into a structural non-DOM boundary": plain Canvas 2D calls and `three` vectors), `globe-logo-mask.ts` 1 (`document.createElement("canvas")` for the logo mask), `globe-renderer.tsx:147` 1 (the spread of the runtime's own orbit handlers on the orbit surface is read as raw markup injection). The original passes its own, older, versions of both checks. The renderer was not rewritten. Logs: `compare/checks/`.
- `--platform-only` passes ("Toolcraft integrity check passed (877 files)"), which is the proof that no toolkit file was touched.

### 1.7 Worklog and journal

`node scripts/toolcraft-journal.mjs import` was run on the untouched legacy worklog: `docs/agent-journal/` holds a byte-exact archive (sha256 `6c46130b…`), 34 extracted records and an index. Then one Decision Trail entry was added, `Iteration 34 - Rebuild on the latest Toolcraft toolkit`, with `Change ID` `73177b34-7f1b-4aa9-a96d-a073c69f5bc2`, a matching journal record and `Active change:` in Status (`workflow.md`, "Text journal"). No earlier entry was edited.

### 1.8 Installed versions are not the same on both sides

The example installs from its lockfile; the starter has none, so the rebuilt app gets whatever npm resolves today. Differences in direct dependencies: react / react-dom 19.2.8 → 19.3.1, `@base-ui/react` 1.7.0 → 1.9.0, `react-resizable-panels` 4.12.3 → 4.27.0, vite 8.2.1 → 8.4.0, tailwindcss 4.3.3 → 4.3.5, `tailwind-merge` 3.6.0 → 3.7.1, `@types/react` 19.2.18 → 19.3.3; `three` 0.185.1, `motion`, `mediabunny` are equal. To keep that out of the conclusions, the rebuilt app was also installed with the example's lockfile (plus `@emotion/is-prop-valid`, minus `cmdk`) and compared again (section 3.11).
````

````markdown
## 2. What the example's old toolkit copy did differently that the product feels

`O/` is `examples/neon-globe/src/toolcraft/runtime`, `N/` is `starter/src/toolcraft/runtime`. Every row was read in both copies; the last column says where it was also measured (section 3).

| # | Area | Old copy | Latest toolkit | Measured |
| - | - | - | - | - |
| 1 | Product definition | flat `defineToolcraft({...})`; a hand-written `ToolcraftAppComposition`; the product authors the Image Export section and the export action | `defineToolcraft({ defaults, base, modules })` (`N/schema/product-base.ts`); `composeToolcraftApp` (`N/react/app-shell/compose-toolcraft-app.tsx`); `imageExportModule()` contributes section `runtime.image-export` and the action | 3.2 |
| 2 | Preview background | the product paints it: `O/export/export-background.ts` `shouldIncludeToolcraftPreviewBackground` (true in finite mode with Background on, false in Infinity) | runtime-owned: a `div[data-toolcraft-finite-background-layer]` under the product in finite mode (`N/react/canvas/finite-canvas-background-layer.tsx`), the viewport's own background colour in Infinity; the helper is gone | 3.3, 3.5 |
| 3 | First panel block | one headerless section `runtime.setup` ("Setup", title not shown, no collapse, no reset) that starts with `Export Settings` `Import Settings` | headerless `runtime.defaults` with `Import Settings` `Export Settings` (order swapped), then `runtime.setup` shown as a titled, collapsible, resettable "Settings" (`N/schema/runtime-defaults-section.ts`, `runtime-setup-section.ts`) | 3.2 |
| 4 | Workspace | absent | select `canvas.workspaceBackground`, Blanc / Dots, default Dots, right of Background colour (`N/schema/workspace-background-control.ts`); an editor decoration below everything, never exported | 3.2, 3.5 |
| 5 | Lock rotation | absent; `O/react/orientation-gizmo/orientation-interaction-coordinator.ts` always grants an interaction | switch `canvas.rotationLocked`, default off, last row of Settings; `beginToolcraftOrientationInteraction` returns `null` while locked and `useToolcraftModelOrbitInteraction` then neither captures nor swallows the press | 3.8 |
| 6 | Infinity and Background | coupled: Infinity cannot be turned on while Background is off, and turning Background off in Infinity switches back to finite (`O/state/canvas-control-target-reducer.ts` 62–110, `canvas-background-state.ts`) | independent (`canvas.infinityBackgroundPolicy: "optional"`) | 3.5 |
| 7 | Typed canvas width / height | the other side is kept and the ratio becomes whatever the two numbers give, usually `Custom` (`O/state/canvas-control-target-reducer.ts` 207–208) | the current ratio is kept and the other side recalculated (`N/…` 223–234) | 3.5 |
| 8 | Custom aspect ratio | the select only | reveals `Ratio W` / `Ratio H` inputs (`N/react/controls-panel/renderers/controls-panel-aspect-ratio.tsx`) | 3.2 |
| 9 | Export button text | the schema label, always "Export PNG" | follows `export.image.format`: "Export PNG" / "Export JPG" | 3.2, 3.6 |
| 10 | Settings files | version 2; accepts versions 1 and 2 of the same app id (`O/react/app-shell/settings-transfer.ts` 115–121) | version 3 with exactly the keys `appId, attachments, canvas, exportedAt, source, timeline, values, version`; anything else is refused (`N/…` 162–176) | 3.7 |
| 11 | Mouse pan | any primary-button drag on the canvas pans (`O/react/canvas/use-canvas-viewport-interactions.ts` 435–462) | only with Space held (`N/react/canvas/use-canvas-viewport-interactions.ts` 98–106, `use-canvas-pan-shortcut.ts`); wheel pan and Ctrl+wheel zoom as before | 3.8 |
| 12 | Infinity → finite | resets the view offset to 0 (`O/state/canvas-reducer.ts` 68–75) | keeps it | 3.8 |
| 13 | Zoom buttons | change zoom only, so the view scales about the world origin (`O/state/canvas-reducer.ts` 154–180) | also rescale the offset, so the viewport centre stays put (`N/state/canvas-reducer.ts` 146–161) | 3.8 |
| 14 | Header "Reset controls" | also zeroes the Infinity view offset (`O/state/canvas-control-target-reducer.ts` 318–325) | leaves the view where it is | 3.8 |
| 15 | Orientation gizmo | no double-click handler | double-click inside the gizmo writes the default pose (`N/react/orientation-gizmo/orientation-gizmo.tsx` 392–413); the drag math file is byte-identical | 3.8 |
| 16 | Export job | reads the live state | renders from a frozen read-only snapshot and can be cancelled (`signal`); background fill, transform, sizes and file name are the same code (`artifact-frame-renderer.ts` differs only by `signal` and the read-only type) | 3.6 |
| 17 | Workspace persistence | key `toolcraft:<id>:state:v2` | same key pattern, so the key follows the identity; a stale-snapshot guard pauses saving when another tab wrote in between (`N/state/persistence-controller.ts`, `N/react/app-shell/toolcraft-persistence-conflict-notice.tsx`) | 3.2 (key only) |

Read in the code but not measured here: section Reset in the latest toolkit resets every control of the section including hidden ones (the old one only the rendered ones); Shift-drag on the gizmo locks to one axis (the old gizmo ignored Shift-drags); the latest persistence refuses any version mismatch where the old one migrated older payloads. None of these touch a product control of this app in its default state.
````
