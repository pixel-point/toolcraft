# WIP notes: `examples/hero` rebuilt on the latest toolkit (`starter/`)

Stopped on request before the task was finished. This file says what is in
`rebuilt/hero/` now, what was measured, and what is still owed. Nothing under
`starter/` or `examples/` was changed (installs and builds there are untracked).

## State in one paragraph

The product is adapted and the assembled app typechecks (only the two known
toolkit errors), passes `vitest run src` with exactly the failures the original
already has, passes `check-toolcraft-integrity.mjs --platform-only` and
`check-toolcraft-docs.mjs`, and builds with `vite build`. It runs in headless
Chromium next to the original, and the scenes match pixel for pixel in the one
state compared so far. NOT done: the comparison deliverable (`compare/`), the
report (`REBUILD-REPORT.md`), the new Decision Trail entry, the adaptation of
the product's Playwright specs, and the run of all checks from a FRESH assembly
(everything below was measured on the working copy the overlay was cut from).

## What is in this folder

- `overlay/`: 369 files (44 MB): every file of the working copy that differs
  from or is absent in `starter/`. 8 of them replace a starter file
  (`package.json`, `docs/toolcraft/agent-worklog.md`, `e2e/app-controls.spec.ts`,
  `src/app/app-acceptance-data.ts`, `app-composition.tsx`, `app-performance.ts`,
  `app-schema.test.ts`, `app-schema.ts`); the rest exist only in the product.
- `assemble.sh <target>`: copies `starter/` (no `node_modules`, no `dist`),
  applies `removed.txt`, lays `overlay/` over it. Tested: `diff -rq starter
  <assembled>` gives 166 "Only in <assembled>" lines and 8 "Files differ" lines
  (the eight above), and no "Only in starter" line.
- `removed.txt`: empty on purpose (see trap 1).

## Baselines (measured, nothing changed)

- `examples/hero`, `npm ci` with its own lockfile: `tsc` passes; `vitest run src`
  = 616 passed, 6 failed tests in 5 files. These are the failures to leave alone:
  1. `app-acceptance.base-coverage.test.ts` > "requires acceptance coverage for
     every visible schema control" (41 errors);
  2. same file > "requires generated product apps to publish a control section
     inventory" (the same 41);
  3. `app-acceptance.product-worklog.test.ts` > "requires product apps to
     replace the starter worklog with decision evidence" (22 errors);
  4. `app-performance.lifecycle.test.ts` > "publishes separate functional
     acceptance and performance gates" (the old gallery-workflow package script);
  5. same file > "documents adaptive delivery routing without command-shaped
     authority" (worklog wording);
  6. `app-schema.test.ts` > "declares complete product acceptance and reload
     persistence" (the same 41);
  plus the file `hero-rows-parity.test.ts`, which fails to load: it reads
  `../recraft-v4-styles/.../hero-card-dispersion-parity.fixture.json` outside
  the repository.
  The 41 errors: 12 x "heading.cta.* interactionId ... does not match
  interactionOwnership"; 4 x a label repeats its section title (Position, Badge,
  Auto scroll, CRT); 10 x Control Section Inventory against the rendered
  sections (`hero-heading` is rendered as two sections, `website-actions` as
  the footer); 7 x reference inventory / transfer mode; 7 x "fileDrop acceptance
  must prove predefined media.defaultAssets ..."; 1 x "Export / footer
  (website.settings) must not include Reset footer actions".
- `examples/hero` `vite build`: passes (`dist` 50 MB, one 34.8 MB chunk).
- Pristine `starter/`, fresh `npm install`: `tsc` = exactly the two known errors
  (`timeline-keyframe-row.tsx(326)`, `timeline-panel.tsx(391)`); `vitest run src`
  = 711 passed, 9 skipped; integrity (platform-only and full), docs and
  code-health checks pass.

## What was changed in the product, by cause

1. Product API (`product-base-validation.ts`): `app-schema.ts` is
   `defineToolcraft({ defaults: appDefaults, base: {...}, modules:
   [mediaSourceModule(), canvasEditingModule()] })`. `persistence` lost
   `key/version/include` (now `{ storage: "localStorage" }`). No timeline, no
   spatial view, no export module: the app has no export (image `user-removed`)
   and a fixed camera. `canvasEditingModule()` is needed because acceptance has
   a `canvas-handle` row (the carousel drag); without it the validator says the
   row "claims canvas.editing proof but that capability is absent".
2. Composition: `composeToolcraftApp(appSchema, { actions: { onPanelAction },
   scene: { canvasContent, renderDefaultCanvasMedia: false, sceneBoundsProvider } })`.
3. PRODUCT BUG (a), scene rect: the old provider returned a constant
   `{0,0,1920,1080}`, consulted by the old runtime only in Infinity. The latest
   runtime uses the provider in both modes and the artboard is centred on the
   world origin, so the constant would shift and clip the section in finite mode
   and stop it following the canvas size. New `getHeroPreviewSceneBounds(size)`
   in `hero-preview-protocol.ts` returns the centred artboard of
   `state.canvas.size`. Measured: the section follows a typed canvas size.
4. PRODUCT BUG (new kind), image size: the latest `ToolcraftImageAsset.size` is
   the scene frame (the canvas size for an upload in finite mode); the picture's
   own pixels are `sourceSize`. `hero-gallery-values.ts` read `asset.size` for
   the card aspect; it now reads `asset.sourceSize`. A test was added in
   `hero-gallery-values.test.ts`.
5. Default media (`ToolcraftDefaultMediaAssetSchema`): each of the 60 default
   assets now declares `ingressPolicy: "prepared-source"`, `position` and
   `sourceSize` instead of `size`.
6. Background: `shouldIncludeToolcraftPreviewBackground` is gone. The section
   (`hero-v4-styles.tsx`) no longer paints the stage colour (the runtime does);
   the product's checker Pattern stays and follows the Background switch value
   alone (the old helper also hid it in Infinity).
7. Acceptance data: exact browser descriptors (`src/app/hero-browser-proof.ts`:
   acceptance id -> spec file, taken from the old `gallery-feature-catalog.json`
   and checked against the original's real Playwright test list: 109 of 110
   rows name a registered test; `persistence.reload` names a title no spec
   registers, in the original too); `finiteSelectors` on all 22 inventory
   entries (13 branches, 1 parameter); `sceneBounds: { kind: "intrinsic" }` on
   both renderer passes; `infinityCanvasCoverage:
   "mode-continuity-and-restoration"`; `exportIntent.image.evidence` and
   `viewInteraction.authority` in the new shapes. CAVEAT for the report: both
   carry the product's own recorded wording (the worklog "Request" line; the
   old evidence sentence), not a verbatim user message: the original chat is
   not in the repository. `canvasHandle.exportCleanTestName` was dropped (the
   field no longer exists).
8. Product tests adapted to facts the toolkit now owns: `app-schema.test.ts`
   (identity is the generated one; Setup is `runtime.defaults` + "Settings";
   browser descriptor), `hero-website-defaults.test.ts` (storage key/version are
   runtime-owned), `hero-preview.runtime.test.ts` (centred scene bounds),
   `hero-default-media.product.test.ts` (`sourceSize`),
   `hero-dispersion-toolcraft.test.ts` (descriptor),
   `binary-media-hydration.product.test.ts` (public `toolcraftReducer`, new API),
   the two preview tests (fixture asset shape, frame mock).
9. Packages: `slugify` 1.6.9 and `jsdom` 29.1.1 added (versions from the
   example's lockfile); `cmdk` not carried. `package-lock.json` in the overlay
   comes from `npm install` on 2026-11-30 (react 19.3.1, @base-ui/react 1.9.0,
   csstype 3.2.4, vite 8.4.0).
10. Not carried from the example: its toolkit copy and every protected file,
    `toolcraft-release.json`, `scripts/gallery-feature-catalog.json`,
    `docs/toolcraft/gallery-migration-notes.json` (old gallery workflow; the
    latest integrity check also refuses extra files under `docs/toolcraft`),
    `.gitignore`, `package-lock.json`.

## Checks run on the working copy, with results

- `tsc -p tsconfig.json --noEmit`: only the two known toolkit errors.
- `vitest run src`: 889 passed, 9 skipped, 4 failed tests + 1 file that fails to
  load. All of them fail in the original too: base-coverage (2 tests, 41
  errors: the same 41 lines as the original, compared with `diff`),
  product-worklog (1 test, now 9 errors instead of 22), app-schema "declares
  complete product acceptance and reload persistence" (the same 41),
  `hero-rows-parity.test.ts` (missing external fixture). The original's two
  `app-performance.lifecycle` failures no longer fail.
- `node --test scripts/autonomous-example.test.mjs scripts/public-assets.test.mjs`: 6/6 pass.
- `check-toolcraft-integrity.mjs --platform-only`: passes (877 files).
- `check-toolcraft-docs.mjs`: passes.
- `vite build`: passes (`dist` 50 MB).
- NOT run: full `check-toolcraft-integrity.mjs`, `check-toolcraft-code-health.mjs`,
  anything from a fresh assembly, any Playwright spec.

## Measured so far in headless Chromium (original `dist` vs rebuilt `dist`)

- Both start, WebGL works (SwiftShader), no console errors.
- Carousel drag (8 mouse moves), click-to-centre glide and one Undo: identical
  pan values in both builds. Product bug (b) (reference comparison of stored
  values) is NOT present: the product compares pan by x and y.
- Product bug (c) does not apply: no gizmo, no Lock rotation switch.
- Row activation by upload (3 rows, Row 5 drop cleared, one image uploaded ->
  5 rows) and the footer Reset work in both. The sphere canvas backing pixels
  after that sequence are IDENTICAL (1920x1016, same SHA-256).
- Typed canvas width 1280: original -> 1280x1080, ratio "Custom"; rebuilt ->
  1280x720, ratio stays 16:9. Typed height 900: rebuilt -> 1600x900.
- Infinity on: original shows the section at the constant 1920x1080 whatever
  the canvas size, hides the stage colour and the Pattern; rebuilt keeps the
  current frame, colour fills the viewport, Pattern stays.
- Background off while in Infinity: original leaves Infinity; rebuilt stays.
- Panel: same product sections and controls in both. Runtime-owned differences:
  new headerless `runtime.defaults` row with "Import Settings | Export Settings"
  (original: "Export Settings | Import Settings" inside Setup); Setup has the
  title "Settings" and a Reset/collapse header; new `Workspace` select (Dots);
  vector read-outs "0.00 | -0.16" instead of "0.00, -0.16". Identity: page title
  "Toolcraft" instead of "Recraft Hero", storage key `toolcraft:toolcraft:state:v2`
  instead of `toolcraft:recraft-hero:state:v1`, settings file
  `toolcraft-settings.json` instead of `hero-settings.json`.
- The footer "Reset" (`website.reset`) is accepted by the latest
  `defineToolcraft` and lands in `runtime.export`, as before.

## Blocker to report (no toolkit edit was made)

The latest toolkit's Playwright harness cannot load ANY spec for this product:
`npx playwright test --list` -> 51 x "Cannot find package '@/section' imported
from src/app/hero-default-media.ts". The product inlines its 36 default JPEGs
with Vite `?inline` imports, and protected e2e files (`toolcraft-product-test.ts`
and others) import the product schema in Node. The old toolkit shipped a Node
asset loader for exactly this (`scripts/gallery-workflow/asset-loader.mjs`,
`register-assets.mjs`, `playwright.config.mjs`: protected there, so not
carried). The original's own test list also loads only through that config.
So `test:browser`, `test:feature` and `verify:delivery` cannot run for this
product on the latest toolkit as it is.

## Next steps, in order

1. Add ONE Decision Trail entry for this rebuild to
   `overlay/docs/toolcraft/agent-worklog.md`: inside "## Decision Trail", after
   "### Template release repair — 2026-09-09", with a new `Change ID`, and
   point `Active change:` (line 3) at it. The journal import is already done
   from the untouched legacy bytes (`overlay/docs/agent-journal/`): do not
   re-run it after editing the worklog.
2. Product e2e files (`overlay/e2e/*`, 47 files, ~8000 lines) are still the
   original's bytes. Adapt at least: `row.browserTestName` -> `row.browser.testName`
   (`hero-native-style-fixture.ts` and every `acceptance.browserTestName`),
   `canvasHandle.exportCleanTestName` -> a literal title in
   `product-gallery-pan.spec.ts`; then typecheck them against the latest e2e
   helpers with a scratch tsconfig. They cannot be executed (blocker above).
3. Comparison (`compare/`, under 15 MB): defaults + 3 product states (Rows,
   Background off, Sphere with edited lens / uploaded image) as canvas backing
   pixels and section screenshots; finite mode; panel section by section from
   the two schema dumps plus the DOM walk; settings export on both sides and
   import across with a dropped image; one carousel drag; typed width; a look
   at https://toolcraft.sh/demos/hero. No export comparison: the app has none.
4. Fresh assembly: `assemble.sh` into a new folder, `npm ci`, then `tsc`,
   `vitest run src`, integrity `--platform-only`, docs check, `vite build`,
   `diff -rq`. Run the full integrity and code-health checks once and report.
5. `REBUILD-REPORT.md` (five parts), then delete this file.

## Traps

1. `examples/hero/src/app/app-schema.test.ts` is a real product test
   ("Recraft Hero schema"), not the old starter template. It is kept and
   adapted, so nothing is deleted from the starter and `removed.txt` is empty.
2. This container has no IPv6. The toolkit's port finder needs 127.0.0.1 and
   ::1 and dies with "No free port found at or above 3002": set
   `TOOLCRAFT_RESOLVED_TEST_PORT=<port>` for Playwright, and serve `dist` with a
   plain static server instead of `npm run dev/preview`.
3. The product canvases use `preserveDrawingBuffer: false`: `toDataURL` is blank
   unless `getContext` is patched before the app loads (see the driver below).
4. Emulate `prefers-reduced-motion: reduce` for stills: it stops auto scroll,
   the row conveyors, the ticker and the motion effects in both builds.
5. The 60 default images need about 50 s to settle in IndexedDB. Uploads (and
   settings imports) queue behind that and sit at "Decoding files 0%". Wait for
   the localStorage key `toolcraft:<id>:state:v<n>` before uploading.
6. `gallery.images` is full at defaults (24 of `hardMaxItems` 24): an extra
   upload is refused. Remove one first, or use a row drop (6 of 8).
7. Headless Chromium needs `--use-gl=angle --use-angle=swiftshader
   --enable-unsafe-swiftshader --ignore-gpu-blocklist` for the WebGL scene.
8. `npx vite-node <script.ts>` run from an app root resolves `@/` and `?inline`,
   so it can dump the resolved schema and acceptance model of either app.
9. Scratch artefacts (baseline logs, both `dist` folders, schema dumps, probe
   scripts) lived outside the repository and are gone with the container.

## The shared browser driver used for the probes

```js
// lib.cjs: one driver for both builds (original dist on :4101, rebuilt dist on :4102)
const { chromium } = require("playwright");
const BUILDS = { original: "http://127.0.0.1:4101/", rebuilt: "http://127.0.0.1:4102/" };
const OUTPUT = '[data-toolcraft-product-output="hero-native-preview"]';

async function launch() {
  return chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
}

// Runs before app code: stubs alert, the file-input click, download capture, readable WebGL frames.
function initScript() {
  window.__alerts = [];
  window.alert = (message) => { window.__alerts.push(String(message)); };
  const originalClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function click() {
    if (this.type === "file") { window.__lastFileInput = this; return; }
    return originalClick.call(this);
  };
  window.__downloads = [];
  const originalCreate = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (object) => {
    const url = originalCreate(object);
    if (object instanceof Blob) window.__downloads.push({ url, blob: object, type: object.type, size: object.size });
    return url;
  };
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function getContext(type, attributes) {
    if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
      return originalGetContext.call(this, type, { ...(attributes || {}), preserveDrawingBuffer: true });
    }
    return originalGetContext.call(this, type, attributes);
  };
}

async function openBuild(browser, name, { viewport = { width: 2200, height: 1300 }, reducedMotion = "reduce" } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion });
  const page = await context.newPage();
  await page.addInitScript(initScript);
  await page.goto(BUILDS[name], { waitUntil: "load" });
  await page.waitForSelector(OUTPUT, { timeout: 60000 });
  return { context, page };
}

async function waitGalleryReady(page) {
  await page.waitForFunction(() => {
    const gallery = document.querySelector("[data-hero-gallery]");
    if (gallery?.getAttribute("data-hero-gallery-ready") !== "true") return false;
    const canvas = document.querySelector("[data-hero-gallery-canvas]");
    return !canvas || canvas.getAttribute("data-hero-gallery-revealed") === "true";
  }, null, { timeout: 120000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

async function waitWorkspaceSettled(page) {
  await page.waitForFunction(() => Object.keys(localStorage).some((key) => /^toolcraft:.*:state:v\d+$/.test(key)), null, { timeout: 180000 });
}

// Stable backing pixels: poll toDataURL until two consecutive reads agree.
async function readCanvases(page) {
  let previous = null;
  for (let i = 0; i < 40; i += 1) {
    const current = await page.evaluate((selector) => [...document.querySelectorAll(`${selector} canvas`)].map((canvas) => ({
      width: canvas.width, height: canvas.height, dataUrl: canvas.width && canvas.height ? canvas.toDataURL("image/png") : null,
    })), OUTPUT);
    const key = JSON.stringify(current.map((c) => c.dataUrl));
    if (previous === key) return current;
    previous = key;
    await page.waitForTimeout(400);
  }
  throw new Error("canvas pixels did not settle");
}
```

Useful selectors, the same in both builds: a control is
`[data-toolcraft-control-target="<target>"]`; a section is
`section[data-toolcraft-controls-section-anchor="toolcraft-controls-section-<id>"]`;
canvas size inputs are `getByRole("textbox")` inside the `canvas.size.width` /
`canvas.size.height` controls; a file drop has a hidden
`input[data-slot="file-upload-input"]` (`setInputFiles` works) and per-image
buttons "Remove <file name>"; the rows collection has "Remove Row" / "Add Row".
