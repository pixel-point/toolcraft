# WIP notes: `fine-details` rebuilt on the latest toolkit

Stopped on request before the task was finished (2026-11-30). This file says
what is done, what is half done, what is not started, which checks ran and with
what result, the exact next steps, and the traps met. **`REBUILD-REPORT.md` and
`compare/` do not exist yet.** Everything below marked "measured" was measured
in this session; nothing here is an expectation.

The comparison scripts lived only in the session's scratchpad, which is not
durable, so they are reproduced verbatim in the appendix at the end of this
file. The pictures and JSON they produced are **not** saved: re-run the scripts
to get them back.

## What is in this folder

- `overlay/`: 367 files. Every file of the rebuilt app that differs from, or is
  absent in, `starter/`. It typechecks.
- `assemble.sh <target>`: copies `starter/` (without `node_modules` and `dist`)
  into a new or empty folder and lays `overlay/` over it. Uses `tar` only.
- `removed.txt`: empty apart from comments. The app deletes no starter file;
  the starter's neutral `src/app/app-schema.test.ts` is *overwritten* by the
  product's own test at the same path (see "Decisions to confirm").

Checked just before this commit: `assemble.sh` into a fresh folder gives a tree
identical to the working copy; `diff -rq starter <assembled>` lists 109 lines,
101 "Only in assembled" (product) and 8 differing files, all product side
(`docs/toolcraft/agent-worklog.md`, `e2e/app-controls.spec.ts`, `package.json`,
`src/app/app-acceptance-data.ts`, `app-composition.tsx`, `app-performance.ts`,
`app-schema.test.ts`, `app-schema.ts`); nothing is missing from the starter.
All 998 `protectedFiles` and all 877 toolkit files hash to the values in
`starter/src/toolcraft/.toolcraft-manifest.json` (0 mismatches).

## Checks that ran, and their result

Original (`examples/fine-details`, installed with its own lockfile, `npm ci`):

| Check | Result |
| --- | --- |
| `tsc -p tsconfig.json --noEmit` | 0 errors |
| `vite build` | writes `dist` |
| `vitest run src` | **19 failed**, 546 passed (565 tests; 9 files failed of 96) |

The 19 failures the original already has under its old toolkit:

- `app-acceptance.base-coverage.test.ts` (2): "requires acceptance coverage for
  every visible schema control", "requires generated product apps to publish a
  control section inventory". 62 coverage errors, all about the product's
  layout: controls gated by `images.mode` / `loading.enabled` / `trail.enabled`
  / `prompt.flight.enabled` living in other sections, the `prompt.flight`
  family split over two sections, `loading.pause` / `trail.resumeDelay` /
  `trail.resumeRamp` "look like transport controls", and the footer `Reset`.
- `app-acceptance.product-worklog.test.ts` (1): 55 worklog errors.
- `app-performance.gates.test.ts` (4): workload dimension `trail-card-count`
  points at `trail.length`, which is not a workload control; pass `media-sync`
  names a cost dimension `trail-image-count` that does not exist; the Prompt
  Flight `actions` control has no `performanceRole`; the envelope is not empty.
- `app-performance.lifecycle.test.ts` (2): package script and worklog wording.
- `app-schema.test.ts` (3): the product's own stale test (expects title
  "Fine Details", three sections, an empty workload envelope).
- `fine-details-carousel-preview-interaction.test.ts` (1),
  `fine-details-prompt-bridge.test.ts` (4): source-text assertions about the
  former iframe bridge.
- `fine-details-preview.product.test.ts` (1): "publishes the editable section
  canvas with local Reset".
- `fine-details-prompt-flight-toolcraft.test.ts` (1): "records the focused
  breadcrumb decision and exact verification scope" (expects "Protocol v13" in
  the worklog).

Rebuilt (working copy = `starter/` + `overlay/`, installed from the lockfile in
the overlay):

| Check | Result |
| --- | --- |
| `tsc -p tsconfig.json --noEmit` | **0 errors** (see note 1) |
| `vite build` | writes `dist` |
| `node scripts/check-toolcraft-integrity.mjs --platform-only` | passed (877 files) |
| `node scripts/check-toolcraft-docs.mjs` | passed |
| `vitest run src` | **21 failed**, 814 passed, 9 skipped (844 tests) |
| `node scripts/check-toolcraft-integrity.mjs` (full) | fails with 269 product-boundary findings (note 2) |
| `node scripts/check-toolcraft-code-health.mjs` | fails: the same boundary findings plus 8 line-budget findings (note 2) |

The 21 failures now:

- **17 the original already had** (same tests, same reasons): base-coverage
  (2), product-worklog (1), performance.gates (4), app-schema.test (3),
  carousel-preview-interaction (1), preview.product (1), prompt-bridge (4),
  prompt-flight-toolcraft "records the focused breadcrumb decision" (1). The
  two `app-performance.lifecycle` failures of the original pass now.
  The coverage errors are down to 41, every one of a kind the original also
  reports; the two performance errors are word for word the original's.
- **4 that are new and are mine to finish** (half done, see below):
  `fine-details-loading-toolcraft.test.ts` "registers the split Loading Wave
  inventory, owners, and acceptance rows";
  `fine-details-prompt-drag.test.ts` "registers one runtime acceptance row for
  drag and animated reset";
  `fine-details-prompt-flight-toolcraft.test.ts` "registers the Prompt Flight
  inventory, owners, and acceptance rows";
  `fine-details-prompt-typing-toolcraft.test.ts` "publishes one cohesive
  eight-control Prompt Typing section".
  These product tests still expect the old acceptance shape (`browser: true`,
  `browserTestName`, inventory entries without `finiteSelectors`). The data was
  converted; these four expectations were not yet.

Note 1. The two known `tsc` errors of the pristine starter (timeline code,
csstype against `MotionStyle`) do **not** appear here, because the overlay's
`package-lock.json` keeps the original's package versions. Whether they appear
with a fresh resolution was not checked in this session.

Note 2. Full integrity findings by kind: 137 "Product CSS Modules cannot
replace public UI chrome or define framework theme tokens" (all in
`src/section/reference/reference-styles.module.css`), 40 "lib.dom capability
cannot be erased…", 36 "DOM markup and interaction semantics are owned by
canonical Toolcraft primitives…", 18 "Public UI descendant owns its border…",
9 "must import components from the public Toolcraft UI root instead of
rendering Base UI directly" (`ai-prompt-input-controls.tsx` uses
`@base-ui/react/select`), 13 raw interactive hosts, 4
`URL.createObjectURL()`, 2 `canvas.toBlob()`, and a few others; two are in
product e2e files. The check did not overflow the stack (no three.js here).
Nothing was rewritten to satisfy it. Line budgets: `app-acceptance-data.ts`
1508 lines (1382 in the original), `reference-styles.module.css` 2793,
`fine-details-settings.ts` 860, and four test files.

Not run at all: `node --test scripts/*.test.mjs`; any Playwright spec of the
product or of the harness; `verify:delivery`; a fresh `assemble.sh` + `npm ci`
+ all checks end to end from the committed overlay (only the tree comparison
above was done); the pristine starter's own `tsc` and `vitest`.

## What was changed in the product, by cause

1. **Product API** (`starter/src/toolcraft/runtime/schema/product-base-validation.ts`,
   `AGENTS.md` "Runtime Contract"). `src/app/app-schema.ts`: flat
   `defineToolcraft({...})` became `{ defaults, base, modules: [mediaSourceModule()] }`;
   the authored `persistence` block (`include`, `key`, `version`) is gone.
   `src/app/app-composition.tsx`: built with `composeToolcraftApp` (ports
   `actions.onPanelAction`, `scene.canvasContent`,
   `scene.renderDefaultCanvasMedia: false`, `scene.sceneBoundsProvider`).
   The app has no timeline, no gizmo and no image/video export, so the only
   module is `mediaSourceModule()`.
2. **Scene bounds** (`core/runtime-boundary.md`, "Canvas Boundary"). The
   provider returned `{ x: 0, y: 0, width, height }`. The old runtime ignored it
   in finite mode; the latest one applies it in both modes and its world origin
   is the artboard centre, so it now returns
   `getToolcraftFiniteArtboardRect(state.canvas.size)`.
3. **Default media** (`runtime/schema/types.ts`,
   `ToolcraftDefaultCanonicalImageAssetSchema`). The 50 default trail images
   declare `ingressPolicy: "canonical-runtime"`, `position` and `sourceSize`.
4. **Uploaded image size: product bug that exists only on the latest toolkit.**
   `createFineDetailsTrailImagesFromMediaAssets` read `asset.size` as the
   decoded pixel size. The latest runtime keeps decoded pixels in
   `asset.sourceSize`; `asset.size` is the scene frame (the artboard for a
   finite upload). The product now reads `sourceSize`. Measured after the fix
   with a 120×240 upload as the only trail image: the original stores
   `size 120×240`, the rebuilt stores `size 1920×1080, sourceSize 120×240`, and
   the trail pixels are identical on both sides. The unfixed variant was not
   built, so "it would have been 16:9" is read from the code, not measured.
5. **Prompt drag: product bug that exists only on the latest toolkit
   (measured).** The latest runtime's canvas viewport is
   `div[data-slot=toolcraft-runtime-canvas][role=application][tabindex=0]`. The
   product decides whether a press starts a drag with
   `target.closest(interactiveSelector)`, and that selector contains
   `[tabindex]:not([tabindex="-1"])`: every press inside the prompt matched the
   runtime's viewport, so the visitor drag and the double-click reset were dead
   (prompt stayed at 640,448.84 while the original moved it to 900,588.84).
   Fixed in `src/section/components/pages/home/fine-details-draggable-prompt.tsx`
   by counting only matches inside the prompt root. After the fix drag and
   double-click are pixel-identical to the original.
6. **Acceptance data** (`src/app/acceptance/types.ts`, `browser-proof.ts`,
   `control-selector-inventory.ts`, `view-interaction.ts`,
   `user-request-evidence.ts`). `browser: true` + `browserTestName` became the
   exact descriptor `{ file, testName, budget }` through the new product file
   `src/app/fine-details-browser-proof.ts` (the name-to-spec table is the old
   `scripts/gallery-feature-catalog.json`, restricted to the 95 rows; budget is
   `extended-io` only for the media-lifecycle and persistence rows). Every
   inventory entry has `finiteSelectors`: 12 branches (all own applicability
   predicates, `affectedTargets: []`) and one parameter (`carousel.count`).
   `exportIntent.image` carries structured evidence for "user-removed";
   `viewInteraction` is `non-spatial`; `infinityCanvasCoverage` is
   `"mode-continuity-and-restoration"`.
7. **Renderer passes** (`src/app/acceptance/infinity-overflow.ts`). Both passes
   of `fine-details-preview-pipeline.ts` declare
   `sceneBounds: { kind: "intrinsic", reason }`.
8. **Product tests adapted to the same contracts**:
   `binary-media-hydration.product.test.ts` (public `toolcraftReducer`,
   `{ base, modules: [] }`), `fine-details-carousel-toolcraft.test.ts` and
   `fine-details-prompt-flight-toolcraft.test.ts` (`browser.testName`),
   `fine-details-trail-media-metadata.test.ts` (`sourceSize`).
9. **Packages**: `package.json` is the starter's plus `slugify` 1.6.6, name
   `fine-details`; `cmdk` is not carried.
10. **Worklog**: the legacy `docs/toolcraft/agent-worklog.md` is copied byte for
    byte and imported with `node scripts/toolcraft-journal.mjs import`
    (`docs/agent-journal/`: README, exact archive, five change records).

Not carried from the example: its toolkit copy, `toolcraft-release.json`,
`scripts/gallery-workflow/**`, `scripts/gallery-feature-catalog.json`,
`docs/toolcraft/gallery-workflow.md`, `docs/toolcraft/gallery-migration-notes.json`
(the latest integrity check rejects any extra file under `docs/toolcraft`), its
`.gitignore`, `cmdk`. Identity and `index.html` are the starter's ("Toolcraft",
appId `toolcraft`).

## Comparison results so far (all measured, same script on both sides)

Method: both production builds served locally, headless Chromium, viewport
2800×1300 at device scale 1 (the 1920×1080 artboard sits at 440,110, clear of
the panel and the toolbar). Time is a paused fake clock advanced one 16 ms
frame at a time; CSS animations are pinned through the Web Animations API;
`Math.random` is seeded (the product draws from it for the trail tilt and the
typing humanize). The product draws DOM, so the scene is a page screenshot
clipped to the section. A repeat of the same side gives 0 differing pixels for
the default scene and for the pointer trail.

Scene, original against rebuilt (1920×1080 = 2,073,600 pixels):

| State | Result |
| --- | --- |
| defaults | identical |
| defaults, 9 s later | identical |
| Images = Loading (wave pinned) | identical |
| Images = Carousel | identical |
| Carousel, 600 ms after the switch (prompt in flight) | identical |
| pointer trail | 15 pixels differ, largest channel difference 1 of 255 |
| restyled (background, grid, typography, prompt shadow) | 163 pixels differ, largest difference 2; a repeat of the rebuilt side alone differs by 317 pixels, largest 3, so this is raster noise |
| trail restyled | identical |
| Loading restyled | identical |
| Carousel restyled | identical |

Resolved schema (dumped from both apps): 90 controls identical in every field
(label, type, default, min, max, step, unit, options, applicability); 5 only
change section (`runtime.settingsTransfer` moves to a new headerless section
`runtime.defaults`; the four setup controls sit under a section now titled
"Settings" instead of an untitled "Setup"); 1 only in the rebuilt
(`canvas.workspaceBackground`, select "Workspace", `Blanc` / `Dots`, default
`dots`). Media assets gain `sourceSize`.

Rendered panel, eight reveal states (all switches, three modes): all 95
controls of the original are reachable in the rebuilt behind the same switches,
same product order, same labels, ranges and shown values. Differences: Import /
Export order swapped (old `Export Settings | Import Settings`, new
`Import Settings | Export Settings`); the Settings section has a title, a
collapse toggle and a section reset; Workspace select; the four vector
controls (`prompt.position`, `prompt.shadow.offset`, `trail.shadow.offset`,
`carousel.shadow.offset`) show X and Y as two editable values with a lock
button per axis (old: one value "0.00, -0.06").

Behaviour the toolkit owns:

- Typed canvas width 1600: original 1600×1080 and ratio becomes Custom;
  rebuilt 1600×900 and ratio stays 16:9. Then height 700: original 1600×700;
  rebuilt 1244×700. Height 600 first: original 1920×600; rebuilt 1067×600.
- Ratio Custom: the rebuilt shows `Ratio width` / `Ratio height` fields, the
  original none; with Custom 1:1, width 1500 gives 1500×1080 on the original
  and 1500×1500 on the rebuilt.
- Infinity canvas on: on the original the section jumps so that its top-left
  corner is at the viewport centre (440,110 → 1400,650); on the rebuilt it does
  not move. Both drop Aspect ratio / Canvas width / Canvas height; the rebuilt
  keeps Workspace. Off again restores both.
- Mouse drag on the empty backdrop: original pans, rebuilt does not; with Space
  held both pan. Inside the section a plain drag pans on neither side; Space +
  drag inside the section pans only on the rebuilt. Wheel and Ctrl + wheel,
  toolbar zoom and Center canvas: same on both.
- Undo / redo, header "Reset controls", the product's footer `Reset`, reload
  persistence: same result on both. Storage key `toolcraft:fine-details:state:v3`
  (version 3) against `toolcraft:toolcraft:state:v2` (version 2).
- Title "Recraft Playground" against "Toolcraft".
- Neither side has a Background switch in Setup (the product's Background
  section has no `export.includeBackground`, so the runtime leaves the section
  to the product on both toolkits), and neither has image or video export.

Settings: original exports `fine-details-settings.json`, version 2, appId
`fine-details`, 87 values; rebuilt exports `toolcraft-settings.json`, version 3,
appId `toolcraft`, 88 values (plus `canvas.workspaceBackground`) and an
`attachments` array of 50. Each side imports its own file. Each side refuses
the other's with `alert("Could not import settings JSON.")`.

Product interactions (after fix 5): prompt drag and double-click reset, section
links, carousel hover and the `<a download>` (same file name, same bytes),
carousel drag, typing into the prompt and submit, the Prompt Flight Run / Reset
actions, the typing phrases collection: no difference in any recorded value,
every picture identical.

toolcraft.sh is not reachable from this environment (the proxy answers 403 to
CONNECT), so the live demo was not looked at.

## Half done

- The four product tests listed above need their expectations moved to the new
  acceptance shape.
- The worklog still lacks the one new Decision Trail entry for this rebuild
  (and the matching `toolcraft-journal.mjs change`). Whatever is written, the
  legacy worklog fails the worklog meta-test as it did in the original.
- The comparison: the measurements above exist, but not as files. Missing
  states: other canvas sizes (the same size on both sides needs different steps
  per side, because the width field behaves differently), Infinity on, zoom.
  The same-side repeat was recorded for three states only.

## Not started

- `REBUILD-REPORT.md`, `compare/`.
- The end-to-end proof from a fresh assembly.
- The pristine starter baseline (fresh install: the two `tsc` errors; its own
  `vitest`).
- Variant builds of the unadapted product (provider at 0,0; `size` instead of
  `sourceSize`) to show each bug instead of deducing it.
- Product e2e specs under the latest harness (their imports resolve; nothing
  else was checked).

## Exact next steps

1. `rebuilt/fine-details/assemble.sh <dir>`, then `npm ci` there.
2. Adapt the four tests; run `npx vitest run src` and confirm that only the 17
   failures the original has remain.
3. Write the Decision Trail entry (focused entry, new `Change ID`, update
   `Active change:`), create the journal change.
4. Save the appendix scripts into a folder, build both sides (`npx vite build`
   in `examples/fine-details` after `npm ci`, and in the assembled folder),
   serve them with `serve.mjs` on 4801 (original) and 4802 (rebuilt), run
   `scenes.cjs`, `panel.cjs`, `runtime.cjs`, `settings.cjs`, `interactions.cjs`
   and the schema dump + `schema-diff.cjs`; copy JSON and pictures to
   `compare/` (under 15 MB).
5. Run the full checks once more, `node --test scripts/*.test.mjs` once.
6. Write `REBUILD-REPORT.md` from the measurements.

## Decisions to confirm

- `src/app/app-schema.test.ts` is kept: in this app it is a product test
  ("Recraft Fine Details schema"), not the old starter's template test, and all
  three of its tests already fail in the original.
- `package-lock.json` is in the overlay, seeded from the example's lockfile, so
  third-party versions equal the original's (the only changes: `cmdk` and its
  Radix tree removed, `@emotion/is-prop-valid` and `@emotion/memoize` added).
  `vercel.json` needs a lockfile for `npm ci`.
- Two product node tests live in `scripts/` (`autonomous-example.test.mjs`,
  `public-assets.test.mjs`). They are carried; they were not run.
- `exportIntent.image.evidence` quotes the user's words as the product's own
  files record them ("экспорт мы не делаем вообще"); the original message was
  not available.
- The legacy `fine-details-preview-pipeline` registration is still used for the
  performance model only and is not passed to the composition, as in the
  original.

## Traps

- No `rsync` in the container: use `tar`.
- Dumping validator output needs a temporary test file inside the app
  (`@/` alias); delete it afterwards and check `git status`.
- `fineDetailsBrowserProof` throws for an unknown scenario name: a row that
  overrides the default name must pass it in, not spread over it.
- `mediaSourceModule()` is refused when the schema has no upload, file drop or
  default asset.
- Under the paused clock the scene mounts at frame 0 on the original and at
  16 ms on the rebuilt: align to "time since mount", not to absolute time.
- Stepping fake time in large chunks made runs differ; one frame per step with
  a real pause after each made them repeat exactly.
- The old toolkit's select popup never becomes "stable" for Playwright while
  the clock is paused: click the option by coordinates.
- `URL.createObjectURL` also serves media presentation blobs: pick the settings
  blob by the href of the clicked download anchor.
- The original logs aborted `blob:` image requests when the canvas is resized;
  they are not errors.

## Appendix: comparison scripts (verbatim)

### `serve.mjs`

```js
// Minimal static server with SPA fallback: node serve.mjs <dir> <port>
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const [dir, port] = [path.resolve(process.argv[2]), Number(process.argv[3])];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff": "font/woff", ".woff2": "font/woff2", ".bin": "application/octet-stream", ".wasm": "application/wasm" };
http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = path.join(dir, urlPath);
  if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dir, "index.html");
  res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`serving ${dir} on ${port}`));
```

### `lib.cjs`

```js
// Shared driver for the original-vs-rebuilt comparison of fine-details.
// Both sides are served locally and driven by exactly the same calls.
const { chromium } = require('playwright');

const SIDES = {
  orig: { url: process.env.ORIG_URL || 'http://127.0.0.1:4801/', storageKey: 'toolcraft:fine-details:state:v3' },
  new: { url: process.env.NEW_URL || 'http://127.0.0.1:4802/', storageKey: 'toolcraft:toolcraft:state:v2' },
};
const VIEWPORT = { width: 2800, height: 1300 };
const T0 = new Date('2026-01-01T00:00:00.000Z');
const SECTION = '[data-recraft-native-section]';

let browser;
async function launch() { browser ??= await chromium.launch(); return browser; }
async function shutdown() { if (browser) await browser.close(); browser = undefined; }

// Runs before any app code: no dialogs, no file chooser, downloads captured.
function initScript() {
  // The product draws from Math.random (trail card tilt, typing humanize):
  // both sides get the same seeded sequence so stills can be compared.
  let seed = 0x2f6e2b1;
  window.__randomCalls = 0;
  Math.random = () => {
    window.__randomCalls += 1;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__alerts = [];
  window.alert = (message) => { window.__alerts.push(String(message)); };
  window.confirm = (message) => { window.__alerts.push('confirm: ' + String(message)); return true; };
  window.__fileInputs = [];
  const inputClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function click() {
    if (this.type === 'file') { window.__fileInputs.push(this); return; }
    return inputClick.call(this);
  };
  window.__blobs = [];
  const createObjectURL = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => { const url = createObjectURL(blob); window.__blobs.push({ url, blob, size: blob.size, type: blob.type }); return url; };
  const revokeObjectURL = URL.revokeObjectURL.bind(URL);
  URL.revokeObjectURL = (url) => { if (!window.__blobs.some((entry) => entry.url === url)) revokeObjectURL(url); };
  window.__anchorClicks = [];
  const anchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function click() {
    if (this.hasAttribute('download') || String(this.href).startsWith('blob:')) {
      window.__anchorClicks.push({ href: this.href, download: this.getAttribute('download') });
      return;
    }
    return anchorClick.call(this);
  };
  // Fake time at which the product scene first appears in the document.
  window.__sceneMountedAt = null;
  const observer = new MutationObserver(() => {
    if (window.__sceneMountedAt === null && document.querySelector('[data-recraft-native-section]')) {
      window.__sceneMountedAt = Date.now();
      observer.disconnect();
    }
  });
  observer.observe(document, { childList: true, subtree: true });
}

// Advance fake time one animation frame at a time, yielding real time after
// each frame so real asynchronous work (fetch, decode, promises) lands on the
// same fake frame in every run.
const FRAME = 16;
async function tick(page, ms, realWaitMs = 10) {
  let left = ms;
  while (left > 0) {
    const chunk = Math.min(FRAME, left);
    await page.clock.runFor(chunk);
    left -= chunk;
    await page.waitForTimeout(realWaitMs);
  }
}

async function open(side, options = {}) {
  const b = await launch();
  const ctx = await b.newContext({ viewport: options.viewport ?? VIEWPORT, deviceScaleFactor: 1, acceptDownloads: true, reducedMotion: options.reducedMotion ?? 'no-preference' });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error') logs.push('console.error: ' + m.text().slice(0, 300)); });
  page.on('pageerror', (e) => logs.push('pageerror: ' + String(e).slice(0, 300)));
  page.on('requestfailed', (r) => logs.push('requestfailed: ' + (r.failure()?.errorText ?? '') + ' ' + r.url().replace(/^(blob:[^/]+\/\/[^/]+\/).*/, '$1<id>').slice(0, 200)));
  await page.addInitScript(initScript);
  if (options.storage) await page.addInitScript(([entries]) => { for (const [k, v] of entries) localStorage.setItem(k, v); }, [Object.entries(options.storage)]);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0);
  await page.goto(SIDES[side].url, { waitUntil: 'load' });
  // Bootstrap needs a few timer turns before the scene mounts: whole frames,
  // each followed by a generous real wait, so the mount frame is the same in
  // every run.
  for (let i = 0; i < 200; i++) {
    await page.waitForTimeout(60);
    if (await page.evaluate(() => window.__sceneMountedAt !== null)) break;
    await page.clock.runFor(FRAME);
  }
  const mountedAt = await page.evaluate(() => window.__sceneMountedAt);
  if (mountedAt === null) throw new Error(side + ': product scene never mounted');
  // Resources load in real time while fake time stands still.
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined))); });
  const handle = { side, ctx, page, logs, mountedAt: mountedAt - T0.getTime(), storageKey: SIDES[side].storageKey };
  // Land every run on the same fake instant relative to the scene mount.
  await alignTo(handle, options.settleMs ?? 1000);
  return handle;
}

// Advance so that exactly `ms` of fake time have passed since the scene mounted.
async function alignTo(h, ms) {
  const now = await h.page.evaluate(() => Date.now() - window.__sceneMountedAt);
  if (ms < now) throw new Error(`${h.side}: cannot align to ${ms}ms, already at ${now}ms`);
  await tick(h.page, ms - now);
  await settleReal(h.page);
}

// Let real-time work (image decode, promises, layout) finish without moving fake time.
async function settleReal(page) {
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.evaluate(async () => { await Promise.all([...document.images].map((img) => (img.complete ? img.decode().catch(() => undefined) : undefined))); });
  await page.waitForTimeout(120);
}

// CSS animations and transitions run on real time: pin each to a fixed point.
async function pinCssAnimations(page, atMs) {
  return page.evaluate((at) => {
    const list = document.getAnimations();
    const summary = [];
    for (const a of list) {
      try {
        const kind = a.constructor.name;
        if (kind === 'CSSTransition') { a.finish(); summary.push(kind); continue; }
        a.pause();
        a.currentTime = at;
        summary.push(kind + ':' + (a.animationName ?? ''));
      } catch { /* detached animation */ }
    }
    return summary.sort();
  }, atMs);
}

async function sceneRect(page) {
  return page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; }, SECTION);
}

async function sceneShot(h, options = {}) {
  if (options.pinAt !== undefined) await pinCssAnimations(h.page, options.pinAt);
  const rect = options.clip ?? (await sceneRect(h.page));
  const clip = { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) };
  return { clip, png: await h.page.screenshot({ clip, animations: 'allow', caret: 'hide' }) };
}

const ctl = (page, target) => page.locator(`[data-toolcraft-control-target="${target}"]`).first();

async function scrollToControl(page, target) { await ctl(page, target).scrollIntoViewIfNeeded().catch(() => undefined); }

async function setSwitch(h, target, on) {
  await scrollToControl(h.page, target);
  const sw = ctl(h.page, target).locator('[role="switch"]').first();
  if ((await sw.getAttribute('aria-checked')) !== String(on)) await sw.click();
  await tick(h.page, 200);
}

async function setSegmented(h, target, label) {
  await scrollToControl(h.page, target);
  await ctl(h.page, target).locator(`[data-slot="toggle-group-item"][aria-label="${label}"]`).first().click();
  await tick(h.page, 200);
}

// Sliders: keyboard on the native range input, the same on both toolkits.
async function nudgeSlider(h, target, key, times = 1) {
  await scrollToControl(h.page, target);
  const input = ctl(h.page, target).locator('input[type="range"]').first();
  await input.focus();
  for (let i = 0; i < times; i++) await h.page.keyboard.press(key);
  await tick(h.page, 200);
  return input.inputValue();
}

async function setText(h, target, value, inputSelector = 'input[data-slot="input"]') {
  await scrollToControl(h.page, target);
  const input = ctl(h.page, target).locator(inputSelector).first();
  await input.click();
  await input.fill(String(value));
  await h.page.keyboard.press('Enter');
  await tick(h.page, 250);
}

async function setColorHex(h, target, hex) { await setText(h, target, hex, 'input[aria-label$="hex"]'); }

async function clickAction(h, target, label) {
  await scrollToControl(h.page, target);
  await ctl(h.page, target).getByRole('button', { name: label, exact: true }).first().click();
  await tick(h.page, 250);
}

// Persisted workspace snapshot (written by the runtime, read back as data).
async function readStorage(h) {
  await tick(h.page, 1200); // let the runtime's debounced persistence run
  return h.page.evaluate((key) => { const raw = localStorage.getItem(key); try { return raw ? JSON.parse(raw) : null; } catch { return raw; } }, h.storageKey);
}

// What the panel shows right now, section by section.
async function readPanel(page) {
  return page.evaluate(() => {
    const text = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : null);
    const sections = [];
    for (const section of document.querySelectorAll('[data-toolcraft-controls-section-anchor]')) {
      const id = section.getAttribute('data-toolcraft-controls-section-anchor').replace('toolcraft-controls-section-', '');
      const title = text(section.querySelector('[data-slot="panel-title"]'));
      const header = section.querySelector('[data-slot="control-section-header"]');
      const controls = [];
      for (const el of section.querySelectorAll('[data-toolcraft-control-target]')) {
        const c = { id: el.getAttribute('data-toolcraft-control-id'), target: el.getAttribute('data-toolcraft-control-target') };
        c.label = text(el.querySelector('[data-slot="template-field-label-text"]'));
        const range = el.querySelector('input[type="range"]');
        const sw = el.querySelector('[role="switch"]');
        const toggles = [...el.querySelectorAll('[data-slot="toggle-group-item"]')];
        const combo = el.querySelector('[role="combobox"]');
        const buttons = [...el.querySelectorAll('[data-slot="panel-actions"] button, [data-slot="actions-control-buttons"] button')];
        const hex = el.querySelector('input[aria-label$="hex"]');
        const opacity = el.querySelector('input[aria-label$="opacity"]');
        const pad = el.querySelector('button[aria-label$="X/Y pad"]');
        const file = el.querySelector('input[type="file"]');
        const plain = el.querySelector('input[data-slot="input"]:not([aria-label])');
        if (range) { c.kind = 'slider'; c.value = range.value; c.min = range.min; c.max = range.max; c.step = range.step; c.valueText = text(el.querySelector('button[aria-label^="Edit"]')); }
        else if (sw) { c.kind = 'switch'; c.value = sw.getAttribute('aria-checked'); }
        else if (toggles.length) { c.kind = 'segmented'; c.options = toggles.map((t) => text(t)); c.value = text(toggles.find((t) => t.getAttribute('aria-pressed') === 'true')); }
        else if (pad) { c.kind = 'vector'; c.valueText = [...el.querySelectorAll('button[aria-label^="Edit"]')].map((b) => text(b)); c.extraButtons = [...el.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label')); }
        else if (hex) { c.kind = opacity ? 'colorOpacity' : 'color'; c.value = hex.value; if (opacity) c.opacity = opacity.value; }
        else if (combo) { c.kind = 'select'; c.value = text(combo); }
        else if (file) { c.kind = 'fileDrop'; c.items = [...el.querySelectorAll('[data-slot="file-upload-preview-item"], .file-upload-preview-item')].length || el.querySelectorAll('button[aria-label^="Remove "]').length; c.accept = file.getAttribute('accept'); c.multiple = file.multiple; }
        else if (buttons.length) { c.kind = 'actions'; c.buttons = buttons.map((b) => text(b)); }
        else if (plain) { c.kind = 'text'; c.value = plain.value; }
        else { c.kind = 'other'; c.text = text(el).slice(0, 120); c.buttons = [...el.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || text(b)).slice(0, 12); c.inputs = [...el.querySelectorAll('input')].map((i) => (i.getAttribute('aria-label') || i.type) + '=' + i.value).slice(0, 12); }
        c.help = !!el.querySelector('[data-slot="tooltip-trigger"][aria-label$="help"]');
        controls.push(c);
      }
      sections.push({ id, title, collapsible: !!(header && (header.getAttribute('role') === 'button' || header.querySelector('button[aria-label^="Toggle"], button[aria-label^="Collapse"], button[aria-label^="Expand"]'))), resettable: !!(header && header.querySelector('button[aria-label^="Reset"]')), controls });
    }
    return sections;
  });
}

async function canvasInfo(page) {
  return page.evaluate((sel) => {
    const attr = (name) => document.querySelector(`[${name}]`)?.getAttribute(name) ?? null;
    const rect = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x * 100) / 100, Math.round(b.y * 100) / 100, Math.round(b.width * 100) / 100, Math.round(b.height * 100) / 100]; };
    return { mode: attr('data-toolcraft-canvas-mode'), zoom: attr('data-toolcraft-canvas-zoom'), offsetX: attr('data-toolcraft-canvas-offset-x'), offsetY: attr('data-toolcraft-canvas-offset-y'), section: rect(document.querySelector(sel)), title: document.title };
  }, SECTION);
}

module.exports = { SIDES, VIEWPORT, T0, SECTION, FRAME, launch, shutdown, open, alignTo, tick, settleReal, pinCssAnimations, sceneRect, sceneShot, ctl, scrollToControl, setSwitch, setSegmented, nudgeSlider, setText, setColorHex, clickAction, readStorage, readPanel, canvasInfo };
```

### `imgtool.cjs`

```js
// Image helper running inside a blank Chromium page: decode PNGs, compare, compose.
const { chromium } = require('playwright');
const fs = require('fs');
let browser, page;
async function init() { if (!page) { browser = await chromium.launch(); page = await (await browser.newContext()).newPage(); await page.goto('about:blank'); } return page; }
async function close() { if (browser) await browser.close(); browser = page = undefined; }
// Compare two PNG buffers. Returns stats; optionally writes a side-by-side JPEG (A | B | diff mask).
async function compare(bufA, bufB, opts = {}) {
  const p = await init();
  return p.evaluate(async ({ a, b, opts }) => {
    const load = async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); return img; };
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const ca = mk(), cb = mk(); const xa = ca.getContext('2d', { willReadFrequently: true }), xb = cb.getContext('2d', { willReadFrequently: true });
    xa.drawImage(ia, 0, 0); xb.drawImage(ib, 0, 0);
    const da = xa.getImageData(0, 0, w, h).data, db = xb.getImageData(0, 0, w, h).data;
    let diff = 0, maxDelta = 0, minX = w, minY = h, maxX = -1, maxY = -1, over8 = 0;
    const cd = mk(); const xd = cd.getContext('2d'); const out = xd.createImageData(w, h);
    for (let i = 0, px = 0; i < da.length; i += 4, px++) {
      const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]));
      if (d > 0) { diff++; if (d > 8) over8++; if (d > maxDelta) maxDelta = d; const x = px % w, y = (px - x) / w; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
        out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 80; out.data[i + 3] = 255; }
      else { const g = (da[i] + da[i + 1] + da[i + 2]) / 3; const v = 255 - (255 - g) * 0.25; out.data[i] = out.data[i + 1] = out.data[i + 2] = v; out.data[i + 3] = 255; }
    }
    const stats = { widthA: ia.width, heightA: ia.height, widthB: ib.width, heightB: ib.height, differingPixels: diff, differingPixelsOver8: over8, totalPixels: w * h, maxChannelDelta: maxDelta, diffBox: diff ? [minX, minY, maxX - minX + 1, maxY - minY + 1] : null, identical: diff === 0 && ia.width === ib.width && ia.height === ib.height };
    let jpeg = null;
    if (opts.compose) {
      xd.putImageData(out, 0, 0);
      const scale = opts.scale ?? 0.5; const pad = 8, label = 26;
      const tiles = opts.withDiff === false ? [[ca, opts.labelA ?? 'original']] .concat([[cb, opts.labelB ?? 'rebuilt']]) : [[ca, opts.labelA ?? 'original'], [cb, opts.labelB ?? 'rebuilt'], [cd, 'differing pixels: ' + diff]];
      const tw = Math.round(w * scale), th = Math.round(h * scale);
      const c = document.createElement('canvas'); c.width = tiles.length * tw + (tiles.length + 1) * pad; c.height = th + label + 2 * pad;
      const x = c.getContext('2d'); x.fillStyle = '#1b1b1f'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
      tiles.forEach(([t, text], i) => { const ox = pad + i * (tw + pad); x.fillStyle = '#e8e8ea'; x.font = '15px sans-serif'; x.fillText(text, ox + 2, pad + 17); x.drawImage(t, ox, pad + label, tw, th); });
      jpeg = c.toDataURL('image/jpeg', opts.quality ?? 0.8).split(',')[1];
    }
    return { stats, jpeg };
  }, { a: bufA.toString('base64'), b: bufB.toString('base64'), opts }).then(({ stats, jpeg }) => { if (jpeg && opts.compose) fs.writeFileSync(opts.compose, Buffer.from(jpeg, 'base64')); return stats; });
}
module.exports = { compare, close };
```

### `runner.cjs`

```js
// Runs named experiments on both sides and records results, pictures and differences.
const fs = require('fs');
const L = require('./lib.cjs');
const { compare, close } = require('./imgtool.cjs');
async function runBoth(file, experiments, only, pictureScale = () => 0.4) {
  const OUT = process.env.OUT || 'out';
  const results = fs.existsSync(`${OUT}/${file}.json`) ? JSON.parse(fs.readFileSync(`${OUT}/${file}.json`, 'utf8')) : {};
  for (const [name, run] of Object.entries(experiments)) {
    if (only.length && !only.includes(name)) continue;
    const res = {};
    for (const side of ['orig', 'new']) {
      const h = await L.open(side);
      try { res[side] = await run(h); } catch (e) { res[side] = { error: String(e).slice(0, 500) }; }
      res[side].consoleErrors = h.logs.filter((l) => !l.startsWith('requestfailed'));
      res[side].failedRequests = h.logs.filter((l) => l.startsWith('requestfailed')).length;
      res[side].alerts = await h.page.evaluate(() => window.__alerts).catch(() => []);
      await h.ctx.close();
    }
    const pictures = {};
    for (const k of Object.keys(res.orig)) if (k.startsWith('_') && Buffer.isBuffer(res.orig[k]) && Buffer.isBuffer(res.new[k])) {
      const pic = `${file}-${name}${k.replace('_', '-')}.jpg`;
      const stats = await compare(res.orig[k], res.new[k], { compose: `${OUT}/${pic}`, scale: pictureScale(k), quality: 0.78 });
      pictures[k.slice(1)] = { file: pic, identical: stats.identical, differingPixels: stats.differingPixels, differingPixelsOver8: stats.differingPixelsOver8, maxChannelDelta: stats.maxChannelDelta, totalPixels: stats.totalPixels, diffBox: stats.diffBox, sizeOriginal: [stats.widthA, stats.heightA], sizeRebuilt: [stats.widthB, stats.heightB] };
    }
    for (const side of ['orig', 'new']) for (const k of Object.keys(res[side])) if (k.startsWith('_')) delete res[side][k];
    const flat = (o, p = '', acc = {}) => { for (const [k, v] of Object.entries(o ?? {})) { if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, p + k + '.', acc); else acc[p + k] = JSON.stringify(v); } return acc; };
    const fa = flat(res.orig), fb = flat(res.new); const differences = {};
    for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) if (fa[k] !== fb[k]) differences[k] = { original: fa[k] === undefined ? '(absent)' : JSON.parse(fa[k]), rebuilt: fb[k] === undefined ? '(absent)' : JSON.parse(fb[k]) };
    results[name] = { original: res.orig, rebuilt: res.new, pictures, differences };
    fs.writeFileSync(`${OUT}/${file}.json`, JSON.stringify(results, null, 1));
    console.log('==', name, '|', Object.keys(differences).length, 'differences |', Object.entries(pictures).map(([k, p]) => `${k}: ${p.identical ? 'IDENTICAL' : p.differingPixels + 'px max ' + p.maxChannelDelta}`).join(', '));
    for (const [k, v] of Object.entries(differences)) console.log('   ', k, '| orig:', JSON.stringify(v.original).slice(0, 160), '| new:', JSON.stringify(v.rebuilt).slice(0, 160));
  }
  await close(); await L.shutdown();
}
module.exports = { runBoth };
```

### `scenes.cjs`

```js
// Scene comparison: the same steps on the original and on the rebuilt app,
// the product section captured as a page screenshot (the product is DOM).
const fs = require('fs');
const L = require('./lib.cjs');
const { compare, close } = require('./imgtool.cjs');

const OUT = process.env.OUT || 'out';
const only = process.argv.slice(2);

// A pointer path across the section, one fake animation frame per step.
async function pointerPath(h, points, stepsPerLeg = 24) {
  const rect = await L.sceneRect(h.page);
  let prev = null;
  for (const [fx, fy] of points) {
    const to = { x: rect.x + fx * rect.width, y: rect.y + fy * rect.height };
    if (prev === null) { await h.page.mouse.move(to.x, to.y); await L.tick(h.page, 16, 45); prev = to; continue; }
    for (let i = 1; i <= stepsPerLeg; i++) {
      await h.page.mouse.move(prev.x + ((to.x - prev.x) * i) / stepsPerLeg, prev.y + ((to.y - prev.y) * i) / stepsPerLeg);
      await L.tick(h.page, 16, 45);
    }
    prev = to;
  }
  await L.settleReal(h.page);
}

const STATES = {
  'defaults': { note: 'Fresh load, nothing touched (Trail mode, finite 1920x1080 artboard).', build: async () => {}, alignTo: 1000 },
  'defaults-later': { note: 'Same as defaults, 9 s of product time later (idle prompt typing has run).', build: async () => {}, alignTo: 9000 },
  'loading': { note: 'Images = Loading (checker-wave placeholders); CSS wave pinned at 700 ms.', build: async (h) => { await L.setSegmented(h, 'images.mode', 'Loading'); }, alignTo: 7000 },
  'carousel': { note: 'Images = Carousel (authored strip, prompt has landed); CSS scroll pinned at 700 ms.', build: async (h) => { await L.setSegmented(h, 'images.mode', 'Carousel'); }, alignTo: 9000 },
  'carousel-mid-flight': { note: 'Images = Carousel, 600 ms after the switch: the prompt is in flight with breadcrumbs.', build: async (h) => { await L.alignTo(h, 2000); await L.setSegmented(h, 'images.mode', 'Carousel'); }, alignTo: 2600 },
  'trail-pointer': { note: 'Trail mode with the pointer swept across the section (cursor trail of default images).', build: async (h) => { await pointerPath(h, [[0.12, 0.3], [0.45, 0.7], [0.8, 0.35], [0.6, 0.8]]); }, alignTo: 2900 },
  'restyled': { note: 'Product controls changed through the panel: background colour, grid, both typography groups, prompt shadow.', build: async (h) => {
      const set = {};
      await L.setColorHex(h, 'appearance.background', '#FFD9B3');
      set['appearance.gridSize'] = await L.nudgeSlider(h, 'appearance.gridSize', 'ArrowRight', 30);
      set['appearance.gridOpacity'] = await L.nudgeSlider(h, 'appearance.gridOpacity', 'ArrowLeft', 45);
      set['typography.upperLeft.left'] = await L.nudgeSlider(h, 'typography.upperLeft.left', 'ArrowRight', 60);
      set['typography.upperLeft.top'] = await L.nudgeSlider(h, 'typography.upperLeft.top', 'ArrowRight', 40);
      set['typography.upperLeft.fontSize'] = await L.nudgeSlider(h, 'typography.upperLeft.fontSize', 'ArrowLeft', 50);
      set['typography.lowerRight.right'] = await L.nudgeSlider(h, 'typography.lowerRight.right', 'ArrowRight', 80);
      set['typography.lowerRight.headingFontSize'] = await L.nudgeSlider(h, 'typography.lowerRight.headingFontSize', 'ArrowLeft', 30);
      set['typography.lowerRight.gap'] = await L.nudgeSlider(h, 'typography.lowerRight.gap', 'ArrowRight', 20);
      set['prompt.shadow.blur'] = await L.nudgeSlider(h, 'prompt.shadow.blur', 'ArrowRight', 30);
      set['prompt.shadow.spread'] = await L.nudgeSlider(h, 'prompt.shadow.spread', 'ArrowRight', 12);
      await L.setText(h, 'prompt.shadow.colorOpacity', '#FF2D55', 'input[aria-label$="hex"]');
      await L.setText(h, 'prompt.shadow.colorOpacity', '80', 'input[aria-label$="opacity"]');
      return set;
    }, alignTo: 12000 },
  'trail-restyled': { note: 'Trail controls changed (card size, radius, border on, shadow colour) and the pointer swept.', build: async (h) => {
      const set = {};
      set['trail.cardSize'] = await L.nudgeSlider(h, 'trail.cardSize', 'ArrowRight', 60);
      set['trail.cardRadius'] = await L.nudgeSlider(h, 'trail.cardRadius', 'ArrowRight', 24);
      set['trail.tilt'] = await L.nudgeSlider(h, 'trail.tilt', 'ArrowRight', 10);
      await L.setSwitch(h, 'trail.border.enabled', true);
      set['trail.border.width'] = await L.nudgeSlider(h, 'trail.border.width', 'ArrowRight', 6);
      await L.alignTo(h, 9000);
      await pointerPath(h, [[0.15, 0.25], [0.5, 0.75], [0.85, 0.3]]);
      return set;
    }, alignTo: 10500 },
  'loading-restyled': { note: 'Loading mode with wave controls changed (cell, contrast, angle, border).', build: async (h) => {
      const set = {};
      await L.setSegmented(h, 'images.mode', 'Loading');
      set['loading.cell'] = await L.nudgeSlider(h, 'loading.cell', 'ArrowRight', 12);
      set['loading.contrast'] = await L.nudgeSlider(h, 'loading.contrast', 'ArrowRight', 20);
      set['loading.angle'] = await L.nudgeSlider(h, 'loading.angle', 'ArrowRight', 25);
      set['loading.border.width'] = await L.nudgeSlider(h, 'loading.border.width', 'ArrowRight', 4);
      set['carousel.radius'] = await L.nudgeSlider(h, 'carousel.radius', 'ArrowRight', 20);
      return set;
    }, alignTo: 14000 },
  'carousel-restyled': { note: 'Carousel mode with count 2, larger gap and radius, border and shadow on.', build: async (h) => {
      const set = {};
      await L.setSegmented(h, 'images.mode', 'Carousel');
      set['carousel.count'] = await L.nudgeSlider(h, 'carousel.count', 'ArrowLeft', 2);
      set['carousel.gap'] = await L.nudgeSlider(h, 'carousel.gap', 'ArrowRight', 30);
      set['carousel.radius'] = await L.nudgeSlider(h, 'carousel.radius', 'ArrowRight', 30);
      await L.setSwitch(h, 'carousel.border.enabled', true);
      set['carousel.border.width'] = await L.nudgeSlider(h, 'carousel.border.width', 'ArrowRight', 5);
      await L.setSwitch(h, 'carousel.shadow.enabled', true);
      return set;
    }, alignTo: 16000 },
};

(async () => {
  const results = fs.existsSync(`${OUT}/scenes.json`) ? JSON.parse(fs.readFileSync(`${OUT}/scenes.json`, 'utf8')) : {};
  for (const [name, spec] of Object.entries(STATES)) {
    if (only.length && !only.includes(name)) continue;
    const res = {};
    for (const side of ['orig', 'new']) {
      const h = await L.open(side);
      const set = await spec.build(h);
      await L.alignTo(h, spec.alignTo);
      const anims = await L.pinCssAnimations(h.page, spec.pinAt ?? 700);
      const shot = await L.sceneShot(h);
      const canvas = await L.canvasInfo(h.page);
      const storage = await L.readStorage(h);
      res[side] = { shot, canvas, anims, set: set ?? null, values: storage?.state?.values ?? null, canvasState: storage?.state?.canvas ?? null, logs: h.logs };
      await h.ctx.close();
    }
    const stats = await compare(res.orig.shot.png, res.new.shot.png, { compose: `${OUT}/scene-${name}.jpg`, scale: 0.4, quality: 0.78 });
    const va = res.orig.values ?? {}, vb = res.new.values ?? {};
    const valueDiffs = {};
    for (const k of new Set([...Object.keys(va), ...Object.keys(vb)])) if (JSON.stringify(va[k]) !== JSON.stringify(vb[k])) valueDiffs[k] = { original: va[k] ?? '(absent)', rebuilt: vb[k] ?? '(absent)' };
    results[name] = {
      note: spec.note, fakeTimeSinceMountMs: spec.alignTo, cssAnimationsPinnedAtMs: spec.pinAt ?? 700,
      pixels: stats, picture: `scene-${name}.jpg`,
      canvas: { original: res.orig.canvas, rebuilt: res.new.canvas },
      cssAnimations: { original: res.orig.anims, rebuilt: res.new.anims },
      sliderValuesAfterSteps: { original: res.orig.set, rebuilt: res.new.set },
      storedValueDifferences: valueDiffs,
      consoleErrors: { original: res.orig.logs, rebuilt: res.new.logs },
    };
    if (!stats.identical) { fs.writeFileSync(`${OUT}/scene-${name}-orig.png`, res.orig.shot.png); fs.writeFileSync(`${OUT}/scene-${name}-new.png`, res.new.shot.png); }
    console.log(name, stats.identical ? 'IDENTICAL' : `DIFF ${stats.differingPixels}px (>8: ${stats.differingPixelsOver8}) max ${stats.maxChannelDelta} box ${JSON.stringify(stats.diffBox)}`, 'valueDiffs', JSON.stringify(valueDiffs).slice(0, 300), 'anims', res.orig.anims.length, res.new.anims.length, 'logs', res.orig.logs.length, res.new.logs.length);
    fs.writeFileSync(`${OUT}/scenes.json`, JSON.stringify(results, null, 1));
  }
  await close(); await L.shutdown();
})().catch((e) => { console.error(e); process.exit(1); });

```

### `panel.cjs`

```js
// Panel comparison as RENDERED: every control the user can reach, on both sides.
// Conditional controls are revealed through the real switches and the mode selector.
const fs = require('fs'); const L = require('./lib.cjs');
const OUT = process.env.OUT || 'out';
const REVEAL = [
  { name: 'trail (defaults)', steps: async () => {} },
  { name: 'trail, every switch on', steps: async (h) => { for (const t of ['trail.border.enabled', 'trail.shadow.enabled', 'prompt.typing.enabled', 'prompt.flight.enabled', 'prompt.flight.ghosts', 'prompt.shadow.enabled']) await L.setSwitch(h, t, true); } },
  { name: 'trail, typing delete style = Instant', steps: async (h) => { await L.setSwitch(h, 'prompt.typing.enabled', true); await L.setSegmented(h, 'prompt.typing.deleteStyle', 'Instant'); } },
  { name: 'loading, wave on', steps: async (h) => { await L.setSegmented(h, 'images.mode', 'Loading'); await L.setSwitch(h, 'loading.enabled', true); } },
  { name: 'loading, wave off', steps: async (h) => { await L.setSegmented(h, 'images.mode', 'Loading'); await L.setSwitch(h, 'loading.enabled', false); } },
  { name: 'carousel, border and shadow on', steps: async (h) => { await L.setSegmented(h, 'images.mode', 'Carousel'); await L.setSwitch(h, 'carousel.border.enabled', true); await L.setSwitch(h, 'carousel.shadow.enabled', true); } },
  { name: 'trail off', steps: async (h) => { await L.setSwitch(h, 'trail.enabled', false); } },
  { name: 'prompt flight off, shadow off', steps: async (h) => { await L.setSwitch(h, 'prompt.flight.enabled', false); await L.setSwitch(h, 'prompt.shadow.enabled', false); } },
];
const key = (c) => c.target + ' #' + c.id;
(async () => {
  const dumps = { orig: {}, new: {} };
  for (const side of ['orig', 'new']) {
    for (const r of REVEAL) { const h = await L.open(side); await r.steps(h); await L.alignTo(h, 6000); dumps[side][r.name] = await L.readPanel(h.page); await h.ctx.close(); }
  }
  const result = { revealStates: REVEAL.map((r) => r.name), perState: {}, controls: {}, differences: [] };
  const seen = { orig: new Map(), new: new Map() };
  for (const r of REVEAL) {
    const a = dumps.orig[r.name], b = dumps.new[r.name];
    const vis = (d) => d.flatMap((s) => s.controls.map((c) => c.target));
    const va = vis(a), vb = vis(b);
    result.perState[r.name] = {
      sectionsOriginal: a.map((s) => `${s.id}${s.title ? ' "' + s.title + '"' : ''} (${s.controls.length})`), sectionsRebuilt: b.map((s) => `${s.id}${s.title ? ' "' + s.title + '"' : ''} (${s.controls.length})`),
      visibleOnlyInOriginal: va.filter((t) => !vb.includes(t)), visibleOnlyInRebuilt: vb.filter((t) => !va.includes(t)), visibleInBoth: va.filter((t) => vb.includes(t)).length,
      sameProductOrder: JSON.stringify(va.filter((t) => !/^(runtime\.|canvas\.)/.test(t))) === JSON.stringify(vb.filter((t) => !/^(runtime\.|canvas\.)/.test(t))),
    };
    for (const [side, d] of [['orig', a], ['new', b]]) for (const s of d) for (const c of s.controls) { const k = key(c); const facts = { section: s.id, sectionTitle: s.title, label: c.label, kind: c.kind, min: c.min, max: c.max, step: c.step, options: c.options, buttons: c.buttons, help: c.help, extraButtons: c.extraButtons, accept: c.accept, multiple: c.multiple }; const prev = seen[side].get(k); if (!prev) seen[side].set(k, { facts, firstState: r.name, values: { [r.name]: c.value ?? c.valueText ?? c.items ?? null } }); else prev.values[r.name] = c.value ?? c.valueText ?? c.items ?? null; }
  }
  const stable = (v) => JSON.stringify(v ?? null);
  for (const k of new Set([...seen.orig.keys(), ...seen.new.keys()])) {
    const a = seen.orig.get(k), b = seen.new.get(k);
    result.controls[k] = { original: a ?? null, rebuilt: b ?? null };
    if (!a || !b) { result.differences.push({ control: k, difference: a ? 'only in original' : 'only in rebuilt', facts: (a ?? b).facts }); continue; }
    for (const f of Object.keys(a.facts)) if (stable(a.facts[f]) !== stable(b.facts[f])) result.differences.push({ control: k, field: f, original: a.facts[f] ?? null, rebuilt: b.facts[f] ?? null });
    for (const st of Object.keys(a.values)) if (st in b.values && stable(a.values[st]) !== stable(b.values[st])) result.differences.push({ control: k, field: `value shown in "${st}"`, original: a.values[st], rebuilt: b.values[st] });
  }
  result.counts = { controlsOriginal: seen.orig.size, controlsRebuilt: seen.new.size, differences: result.differences.length };
  fs.writeFileSync(`${OUT}/panel.json`, JSON.stringify(result, null, 1));
  fs.writeFileSync(`${OUT}/panel-dump-original.json`, JSON.stringify(dumps.orig, null, 1));
  fs.writeFileSync(`${OUT}/panel-dump-rebuilt.json`, JSON.stringify(dumps.new, null, 1));
  console.log(JSON.stringify(result.counts));
  for (const [n, s] of Object.entries(result.perState)) console.log(n, '| both', s.visibleInBoth, '| only orig', s.visibleOnlyInOriginal, '| only new', s.visibleOnlyInRebuilt, '| same product order', s.sameProductOrder);
  for (const d of result.differences) console.log(' DIFF', JSON.stringify(d).slice(0, 330));
  await L.shutdown();
})().catch((e) => { console.error(e); process.exit(1); });
```

### `runtime.cjs`

```js
// Behaviour the TOOLKIT owns, measured the same way on both sides.
const fs = require('fs');
const L = require('./lib.cjs');
const { compare, close } = require('./imgtool.cjs');
const OUT = process.env.OUT || 'out';

const setup = async (h) => {
  const p = await L.readPanel(h.page);
  const all = p.flatMap((s) => s.controls);
  const g = (t) => all.find((c) => c.target === t);
  const info = await L.canvasInfo(h.page);
  return { aspectRatio: g('canvas.aspectRatio')?.value?.replace('▼', '') ?? null, width: g('canvas.size.width')?.value ?? null, height: g('canvas.size.height')?.value ?? null, infinity: g('canvas.infinity')?.value ?? null, workspace: g('canvas.workspaceBackground')?.value?.replace('▼', '') ?? null, setupControls: p.filter((s) => s.id.startsWith('runtime.')).map((s) => `${s.id}${s.title ? ' "' + s.title + '"' : ''}: ${s.controls.map((c) => c.id).join(', ')}`), canvasMode: info.mode, zoom: info.zoom, offset: [info.offsetX, info.offsetY], sectionRect: info.section };
};
const openOptions = async (h, target) => { await L.scrollToControl(h.page, target); await L.ctl(h.page, target).locator('[role="combobox"]').click(); await L.tick(h.page, 320); return h.page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent.trim())); };
// Options are picked by a pointer click at the option's centre: the old toolkit's
// popup keeps its first item under a transition that never reaches "stable"
// while the fake clock stands still.
const pick = async (h, label) => {
  const box = await h.page.evaluate((text) => { const o = [...document.querySelectorAll('[role="option"]')].find((e) => e.textContent.trim() === text); if (!o) return null; o.scrollIntoView({ block: 'nearest' }); const b = o.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, label);
  if (!box) throw new Error('option not found: ' + label);
  await h.page.mouse.click(box.x, box.y);
  await L.tick(h.page, 320);
};
const toolbarButton = (h, name) => h.page.locator('[data-toolcraft-inspect-toolbar]').getByRole('button', { name, exact: true });

const EXPERIMENTS = {
  'typed-canvas-width': async (h) => { const out = { start: await setup(h) }; await L.setText(h, 'canvas.size.width', '1600'); out.afterWidth1600 = await setup(h); await L.setText(h, 'canvas.size.height', '700'); out.thenHeight700 = await setup(h); return out; },
  'typed-canvas-height-first': async (h) => { const out = {}; await L.setText(h, 'canvas.size.height', '600'); out.afterHeight600 = await setup(h); return out; },
  'aspect-ratio': async (h) => {
    const out = { options: await openOptions(h, 'canvas.aspectRatio') };
    await pick(h, '1:1'); out.after1to1 = await setup(h);
    await openOptions(h, 'canvas.aspectRatio'); await pick(h, 'Custom'); out.afterCustom = await setup(h);
    out.customInputs = await h.page.evaluate(() => [...document.querySelectorAll('[data-toolcraft-control-target="canvas.aspectRatio"] input')].filter((i) => i.getAttribute('aria-label')).map((i) => i.getAttribute('aria-label') + '=' + i.value));
    await L.setText(h, 'canvas.size.width', '1500'); out.customThenWidth1500 = await setup(h);
    return out;
  },
  'workspace': async (h) => {
    const out = { present: (await L.ctl(h.page, 'canvas.workspaceBackground').count()) > 0 };
    const backdrop = async () => (await h.page.screenshot({ clip: { x: 40, y: 500, width: 360, height: 240 } }));
    out._backdropDefault = await backdrop();
    if (out.present) { out.options = await openOptions(h, 'canvas.workspaceBackground'); await pick(h, 'Blanc'); out.afterBlanc = await setup(h); out._backdropBlanc = await backdrop(); }
    return out;
  },
  'infinity': async (h) => {
    const out = { before: await setup(h) };
    await L.setSwitch(h, 'canvas.infinity', true); out.on = await setup(h);
    out._pageOn = await h.page.screenshot();
    await L.setSwitch(h, 'canvas.infinity', false); out.offAgain = await setup(h);
    return out;
  },
  'pan-and-zoom': async (h) => {
    const out = { start: await setup(h) };
    const drag = async (from, by) => { await h.page.mouse.move(from[0], from[1]); await h.page.mouse.down(); for (let i = 1; i <= 10; i++) { await h.page.mouse.move(from[0] + (by[0] * i) / 10, from[1] + (by[1] * i) / 10); await L.tick(h.page, 16); } await h.page.mouse.up(); await L.tick(h.page, 200); };
    await drag([220, 700], [150, 80]); out.afterPlainDragOnBackdrop = await setup(h);
    await h.page.keyboard.down('Space'); await drag([220, 700], [150, 80]); await h.page.keyboard.up('Space'); out.afterSpaceDragOnBackdrop = await setup(h);
    await drag([900, 300], [120, 60]); out.afterPlainDragInsideSection = await setup(h);
    await h.page.keyboard.down('Space'); await drag([900, 300], [120, 60]); await h.page.keyboard.up('Space'); out.afterSpaceDragInsideSection = await setup(h);
    await h.page.mouse.move(220, 700); await h.page.mouse.wheel(0, 240); await L.tick(h.page, 300); out.afterWheelOnBackdrop = await setup(h);
    await h.page.keyboard.down('Control'); await h.page.mouse.wheel(0, -240); await h.page.keyboard.up('Control'); await L.tick(h.page, 300); out.afterCtrlWheelOnBackdrop = await setup(h);
    await toolbarButton(h, 'Center canvas').click(); await L.tick(h.page, 400); out.afterCenterCanvas = await setup(h);
    await toolbarButton(h, 'Zoom out').click(); await L.tick(h.page, 400); out.afterZoomOut = await setup(h);
    await toolbarButton(h, 'Zoom in').click(); await toolbarButton(h, 'Zoom in').click(); await L.tick(h.page, 400); out.afterZoomInTwice = await setup(h);
    return out;
  },
  'history-and-reset': async (h) => {
    const out = {}; const grid = async () => (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'appearance.gridSize')?.value;
    out.gridStart = await grid(); await L.nudgeSlider(h, 'appearance.gridSize', 'ArrowRight', 12); out.gridAfterNudge = await grid();
    await toolbarButton(h, 'Undo').click(); await L.tick(h.page, 300); out.gridAfterUndo = await grid();
    await toolbarButton(h, 'Redo').click(); await L.tick(h.page, 300); out.gridAfterRedo = await grid();
    await L.setSegmented(h, 'images.mode', 'Loading'); await L.setText(h, 'canvas.size.width', '1600');
    out.beforeHeaderReset = { grid: await grid(), ...(await setup(h)) };
    await h.page.locator('[data-toolcraft-controls-panel-shell]').getByRole('button', { name: 'Reset controls', exact: true }).first().click(); await L.tick(h.page, 500);
    out.afterHeaderReset = { grid: await grid(), mode: (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'images.mode')?.value, ...(await setup(h)) };
    return out;
  },
  'product-reset-action': async (h) => {
    const out = {}; const read = async () => { const all = (await L.readPanel(h.page)).flatMap((s) => s.controls); return { grid: all.find((c) => c.target === 'appearance.gridSize')?.value, mode: all.find((c) => c.target === 'images.mode')?.value, trailImages: all.find((c) => c.target === 'trail.images')?.items ?? null, ...(await setup(h)) }; };
    await L.nudgeSlider(h, 'appearance.gridSize', 'ArrowRight', 12); await L.setSegmented(h, 'images.mode', 'Carousel'); await L.setText(h, 'canvas.size.width', '1600');
    out.before = await read();
    await L.clickAction(h, 'website.settings', 'Reset'); await L.tick(h.page, 800);
    out.afterProductReset = await read();
    return out;
  },
  'reload-persistence': async (h) => {
    const out = {}; const grid = async () => (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'appearance.gridSize')?.value;
    await L.nudgeSlider(h, 'appearance.gridSize', 'ArrowRight', 12); await L.setSegmented(h, 'images.mode', 'Loading'); await L.setText(h, 'canvas.size.width', '1600');
    out.beforeReload = { grid: await grid(), ...(await setup(h)) };
    const stored = await L.readStorage(h);
    out.storageKeys = await h.page.evaluate(() => Object.keys(localStorage).sort());
    out.snapshot = { version: stored?.version ?? null, topLevelKeys: stored ? Object.keys(stored) : null, stateKeys: stored?.state ? Object.keys(stored.state) : null, canvas: stored?.state?.canvas ?? null };
    await h.page.reload({ waitUntil: 'load' });
    for (let i = 0; i < 200; i++) { await h.page.waitForTimeout(60); if (await h.page.evaluate(() => !!document.querySelector('[data-recraft-native-section]'))) break; await h.page.clock.runFor(16); }
    await L.tick(h.page, 1500); await L.settleReal(h.page);
    out.afterReload = { grid: await grid(), mode: (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'images.mode')?.value, ...(await setup(h)) };
    return out;
  },
  'identity-and-theme': async (h) => {
    const out = { title: await h.page.title(), appTitleMeta: await h.page.evaluate(() => document.querySelector('meta[name="toolcraft-app-title"]')?.content ?? null), theme: await h.page.evaluate(() => document.querySelector('[data-toolcraft-theme]')?.getAttribute('data-toolcraft-theme')), toolbar: await h.page.evaluate(() => [...document.querySelectorAll('[data-toolcraft-inspect-toolbar] button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim())), panelTitle: await h.page.evaluate(() => document.querySelector('[data-toolcraft-controls-panel-shell] [data-slot="panel-title"], [data-toolcraft-controls-panel-shell] h2, [data-toolcraft-controls-panel-shell] p')?.textContent ?? null) };
    await toolbarButton(h, 'Light theme').click(); await L.tick(h.page, 400);
    out.themeAfterToggle = await h.page.evaluate(() => document.querySelector('[data-toolcraft-theme]')?.getAttribute('data-toolcraft-theme'));
    out.storageKeys = await h.page.evaluate(() => Object.keys(localStorage).sort());
    return out;
  },
};

const only = process.argv.slice(2);
(async () => {
  const results = fs.existsSync(`${OUT}/runtime.json`) ? JSON.parse(fs.readFileSync(`${OUT}/runtime.json`, 'utf8')) : {};
  for (const [name, run] of Object.entries(EXPERIMENTS)) {
    if (only.length && !only.includes(name)) continue;
    const res = {};
    for (const side of ['orig', 'new']) { const h = await L.open(side); try { res[side] = await run(h); } catch (e) { res[side] = { error: String(e).slice(0, 400) }; } res[side].consoleErrors = h.logs.filter((l) => !l.startsWith('requestfailed')); res[side].alerts = await h.page.evaluate(() => window.__alerts); await h.ctx.close(); }
    // pictures (keys starting with "_" hold PNG buffers)
    const pictures = {};
    for (const k of Object.keys(res.orig)) if (k.startsWith('_') && res.new[k]) { const file = `runtime-${name}${k.replace('_', '-')}.jpg`; const stats = await compare(res.orig[k], res.new[k], { compose: `${OUT}/${file}`, scale: k.startsWith('_page') ? 0.28 : 1, withDiff: false, quality: 0.8 }); pictures[k.slice(1)] = { file, differingPixels: stats.differingPixels, totalPixels: stats.totalPixels }; }
    for (const side of ['orig', 'new']) for (const k of Object.keys(res[side])) if (k.startsWith('_')) delete res[side][k];
    const flat = (o, p = '', acc = {}) => { for (const [k, v] of Object.entries(o ?? {})) { if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, p + k + '.', acc); else acc[p + k] = JSON.stringify(v); } return acc; };
    const fa = flat(res.orig), fb = flat(res.new); const differences = {};
    for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) if (fa[k] !== fb[k]) differences[k] = { original: fa[k] === undefined ? '(absent)' : JSON.parse(fa[k]), rebuilt: fb[k] === undefined ? '(absent)' : JSON.parse(fb[k]) };
    results[name] = { original: res.orig, rebuilt: res.new, pictures, differences };
    fs.writeFileSync(`${OUT}/runtime.json`, JSON.stringify(results, null, 1));
    console.log('==', name, Object.keys(differences).length, 'differences');
    for (const [k, v] of Object.entries(differences)) console.log('   ', k, '| orig:', JSON.stringify(v.original).slice(0, 150), '| new:', JSON.stringify(v.rebuilt).slice(0, 150));
  }
  await close(); await L.shutdown();
})().catch((e) => { console.error(e); process.exit(1); });
```

### `settings.cjs`

```js
// Settings transfer: export on both sides, then import each file into each side.
const fs = require('fs');
const L = require('./lib.cjs');
const OUT = process.env.OUT || 'out';

const transfer = (h, name) => L.ctl(h.page, 'runtime.settingsTransfer').getByRole('button', { name, exact: true });

async function exportSettings(h) {
  const before = await h.page.evaluate(() => ({ blobs: window.__blobs.length, clicks: window.__anchorClicks.length }));
  const download = h.page.waitForEvent('download', { timeout: 4000 }).catch(() => null);
  await transfer(h, 'Export Settings').click();
  await L.tick(h.page, 600);
  const dl = await download;
  const captured = await h.page.evaluate(async ({ blobs, clicks }) => {
    // Media presentation blobs are created through the same API: take the JSON one.
    const click = window.__anchorClicks.slice(clicks).pop();
    const fresh = window.__blobs.slice(blobs);
    const blob = fresh.find((entry) => click && entry.url === click.href) ?? fresh.filter((entry) => /json|text/.test(entry.type)).pop();
    return { text: blob ? await blob.blob.text() : null, mime: blob?.type ?? null, anchor: click ?? null };
  }, before);
  let text = captured.text; let fileName = captured.anchor?.download ?? null;
  if (dl) { fileName = dl.suggestedFilename(); if (text === null) { const p = await dl.path(); text = fs.readFileSync(p, 'utf8'); } }
  return { fileName, mime: captured.mime, text, viaNativeDownload: !!dl };
}

async function importSettings(h, text, fileName) {
  const before = await h.page.evaluate(() => ({ inputs: window.__fileInputs.length, alerts: window.__alerts.length }));
  const chooser = h.page.waitForEvent('filechooser', { timeout: 2500 }).catch(() => null);
  await transfer(h, 'Import Settings').click();
  await L.tick(h.page, 300);
  const fc = await chooser;
  let route = 'none';
  if (fc) { await fc.setFiles({ name: fileName, mimeType: 'application/json', buffer: Buffer.from(text, 'utf8') }); route = 'native file chooser'; }
  else {
    route = await h.page.evaluate(({ start, text, fileName }) => {
      const input = window.__fileInputs.slice(start).pop() ?? document.querySelector('[data-toolcraft-control-target="runtime.settingsTransfer"] input[type="file"]');
      if (!input) return 'no file input found';
      const dt = new DataTransfer(); dt.items.add(new File([text], fileName, { type: 'application/json' }));
      input.files = dt.files;
      input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
      return 'captured input.click() on a file input (accept=' + input.getAttribute('accept') + ')';
    }, { start: before.inputs, text, fileName });
  }
  await L.tick(h.page, 1500); await L.settleReal(h.page); await L.tick(h.page, 500);
  const feedback = await h.page.evaluate(({ alerts }) => ({ alerts: window.__alerts.slice(alerts), toasts: [...document.querySelectorAll('[data-sonner-toast], [role="status"], [role="alert"]')].map((t) => t.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean) }), before);
  return { route, ...feedback };
}

const snapshot = async (h) => {
  const all = (await L.readPanel(h.page)).flatMap((s) => s.controls); const g = (t) => all.find((c) => c.target === t);
  return { background: g('appearance.background')?.value, gridSize: g('appearance.gridSize')?.value, mode: g('images.mode')?.value, carouselCount: g('carousel.count')?.value ?? null, aspectRatio: g('canvas.aspectRatio')?.value?.replace('▼', '') ?? null, width: g('canvas.size.width')?.value ?? null, height: g('canvas.size.height')?.value ?? null, infinity: g('canvas.infinity')?.value, workspace: g('canvas.workspaceBackground')?.value?.replace('▼', '') ?? null, trailImages: g('trail.images')?.items ?? null, promptShadow: g('prompt.shadow.enabled')?.value };
};

async function modify(h) {
  await L.setColorHex(h, 'appearance.background', '#D6F5E3');
  await L.nudgeSlider(h, 'appearance.gridSize', 'ArrowRight', 20);
  await L.setSwitch(h, 'prompt.shadow.enabled', false);
  await L.setSegmented(h, 'images.mode', 'Carousel');
  await L.nudgeSlider(h, 'carousel.count', 'ArrowLeft', 1);
  // The same final canvas on both sides, whatever the width field does to the ratio.
  await L.setText(h, 'canvas.size.width', '1600'); await L.setText(h, 'canvas.size.height', '900');
}

const describe = (text) => { let json; try { json = JSON.parse(text); } catch { return { parseError: true }; } const shape = (v, d = 0) => (v === null ? null : Array.isArray(v) ? `array(${v.length})` : typeof v === 'object' ? (d >= 2 ? `object(${Object.keys(v).length})` : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x, d + 1)]))) : v); return { topLevelKeys: Object.keys(json), version: json.version ?? null, appId: json.appId ?? json.app?.id ?? null, shape: shape(json) }; };

(async () => {
  const result = { exports: {}, imports: [] };
  const files = {};
  for (const side of ['orig', 'new']) {
    for (const state of ['defaults', 'modified']) {
      const h = await L.open(side);
      if (state === 'modified') await modify(h);
      const before = await snapshot(h);
      const exp = await exportSettings(h);
      const file = `settings-${state}-${side === 'orig' ? 'original' : 'rebuilt'}.json`;
      if (exp.text !== null) fs.writeFileSync(`${OUT}/${file}`, exp.text);
      files[`${state}:${side}`] = { text: exp.text, fileName: exp.fileName ?? 'settings.json' };
      result.exports[`${state}:${side}`] = { savedAs: file, downloadFileName: exp.fileName, mime: exp.mime, bytes: exp.text?.length ?? null, viaNativeDownload: exp.viaNativeDownload, panelWhenExported: before, ...(exp.text ? describe(exp.text) : { missing: true }), alerts: await h.page.evaluate(() => window.__alerts), consoleErrors: h.logs.filter((l) => !l.startsWith('requestfailed')) };
      await h.ctx.close();
      console.log('export', state, side, exp.fileName, exp.text?.length, JSON.stringify(result.exports[`${state}:${side}`].topLevelKeys), 'version', result.exports[`${state}:${side}`].version, 'appId', result.exports[`${state}:${side}`].appId);
    }
  }
  for (const from of ['orig', 'new']) for (const into of ['orig', 'new']) {
    const f = files[`modified:${from}`]; if (!f?.text) continue;
    const h = await L.open(into);
    const before = await snapshot(h);
    const fb = await importSettings(h, f.text, f.fileName);
    const after = await snapshot(h);
    const changed = Object.keys(after).filter((k) => JSON.stringify(after[k]) !== JSON.stringify(before[k]));
    const entry = { file: `modified settings exported by the ${from === 'orig' ? 'original' : 'rebuilt'}`, importedInto: into === 'orig' ? 'original' : 'rebuilt', route: fb.route, alerts: fb.alerts, toasts: fb.toasts, applied: changed.length > 0, panelBefore: before, panelAfter: after, changedFields: changed, consoleErrors: h.logs.filter((l) => !l.startsWith('requestfailed')) };
    result.imports.push(entry);
    console.log('import', from, '->', into, '| applied', entry.applied, '| alerts', JSON.stringify(fb.alerts).slice(0, 300), '| toasts', JSON.stringify(fb.toasts).slice(0, 200), '| after', JSON.stringify(after).slice(0, 260));
    await h.ctx.close();
  }
  fs.writeFileSync(`${OUT}/settings.json`, JSON.stringify(result, null, 1));
  await L.shutdown();
})().catch((e) => { console.error(e); process.exit(1); });
```

### `interactions.cjs`

```js
// Product interactions inside the section, the same gestures on both sides.
const fs = require('fs'); const zlib = require('zlib'); const crypto = require('crypto');
const L = require('./lib.cjs'); const { runBoth } = require('./runner.cjs');

const rel = async (h, selector) => h.page.evaluate(([sel, sec]) => { const s = document.querySelector(sec).getBoundingClientRect(); const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); const r = (n) => Math.round(n * 100) / 100; return [r(b.x - s.x), r(b.y - s.y), r(b.width), r(b.height)]; }, [selector, L.SECTION]);
const offsets = async (h) => { const i = await L.canvasInfo(h.page); return [i.offsetX, i.offsetY]; };
const drag = async (h, from, by, steps = 13) => { await h.page.mouse.move(from.x, from.y); await L.tick(h.page, 32); await h.page.mouse.down(); for (let i = 1; i <= steps; i++) { await h.page.mouse.move(from.x + (by.x * i) / steps, from.y + (by.y * i) / steps); await L.tick(h.page, 16, 20); } await h.page.mouse.up(); await L.tick(h.page, 64); };
const abs = async (h, selector, fx, fy) => h.page.evaluate(([sel, fx, fy]) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.x + b.width * fx, y: b.y + b.height * fy }; }, [selector, fx, fy]);
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const values = async (h, keys) => { const s = await L.readStorage(h); return Object.fromEntries(keys.map((k) => [k, s?.state?.values?.[k] ?? null])); };

// A tiny PNG so the upload has known pixels and a known 1:2 shape.
function png(width, height) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (width * 4 + 1)] = 0; for (let x = 0; x < width; x++) { const o = y * (width * 4 + 1) + 1 + x * 4; raw[o] = Math.round((255 * x) / width); raw[o + 1] = Math.round((255 * y) / height); raw[o + 2] = (x + y) % 32 < 16 ? 220 : 40; raw[o + 3] = 255; } }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0); return Buffer.concat([len, body, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const pointerPath = async (h, points, stepsPerLeg = 24) => { const rect = await L.sceneRect(h.page); let prev = null; for (const [fx, fy] of points) { const to = { x: rect.x + fx * rect.width, y: rect.y + fy * rect.height }; if (!prev) { await h.page.mouse.move(to.x, to.y); await L.tick(h.page, 16, 45); prev = to; continue; } for (let i = 1; i <= stepsPerLeg; i++) { await h.page.mouse.move(prev.x + ((to.x - prev.x) * i) / stepsPerLeg, prev.y + ((to.y - prev.y) * i) / stepsPerLeg); await L.tick(h.page, 16, 45); } prev = to; } await L.settleReal(h.page); };

const EXPERIMENTS = {
  'prompt-drag': async (h) => {
    const out = { promptBefore: await rel(h, '[data-fine-details-prompt]'), canvasOffsetBefore: await offsets(h) };
    const grip = await abs(h, '[data-fine-details-prompt]', 0.5, 0.08);
    await drag(h, grip, { x: 260, y: 140 });
    out.promptAfterDrag = await rel(h, '[data-fine-details-prompt]');
    out.canvasOffsetAfterDrag = await offsets(h);
    await L.alignTo(h, 3000);
    out._afterDrag = (await L.sceneShot(h)).png;
    out.storedAfterDrag = await values(h, ['prompt.position']);
    const p = await abs(h, '[data-fine-details-prompt]', 0.5, 0.08);
    await h.page.mouse.dblclick(p.x, p.y); await L.alignTo(h, 7000);
    out.promptAfterDoubleClick = await rel(h, '[data-fine-details-prompt]');
    out._afterDoubleClick = (await L.sceneShot(h)).png;
    return out;
  },
  'section-links': async (h) => {
    const list = () => h.page.evaluate((sec) => [...document.querySelector(sec).querySelectorAll('a')].map((a) => ({ text: a.textContent.replace(/\s+/g, ' ').trim(), aria: a.getAttribute('aria-label'), href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), download: a.getAttribute('download') })), L.SECTION);
    const out = { anchorsInTrailMode: await list() };
    await L.setSegmented(h, 'images.mode', 'Carousel'); await L.alignTo(h, 9000);
    out.anchorsInCarouselMode = await list();
    const requested = []; await h.ctx.route(/recraft\.ai/, (route) => { requested.push({ url: route.request().url(), navigation: route.request().isNavigationRequest() }); route.abort(); });
    const popup = h.ctx.waitForEvent('page', { timeout: 3000 }).then((p) => 'new tab').catch(() => 'same tab or none');
    const link = h.page.locator('[data-fine-details-history-link]').first();
    out.historyLink = { visible: await link.isVisible().catch(() => false) };
    await link.click({ timeout: 5000 }).catch((e) => { out.historyLink.clickError = String(e).slice(0, 160); });
    await L.tick(h.page, 400);
    out.historyLink.opened = await popup; out.historyLink.requested = requested;
    out.historyLink.pageUrlAfter = h.page.url().replace(/:\d+/, ':<port>');
    return out;
  },
  'carousel-download': async (h) => {
    await L.setSegmented(h, 'images.mode', 'Carousel'); await L.alignTo(h, 9000); await L.pinCssAnimations(h.page, 700);
    const out = {};
    const card = await abs(h, '[data-fine-details-carousel] a[download]', 0.5, 0.5).catch(() => null);
    const anchor = h.page.locator(`${L.SECTION} a[download]`).first();
    out.anchor = await anchor.evaluate((a) => ({ aria: a.getAttribute('aria-label'), href: a.getAttribute('href'), download: a.getAttribute('download'), resolved: new URL(a.href).pathname }));
    await anchor.hover({ force: true }).catch(() => undefined); await L.tick(h.page, 400); await L.pinCssAnimations(h.page, 700);
    out._hover = (await L.sceneShot(h)).png;
    const download = h.page.waitForEvent('download', { timeout: 6000 }).catch(() => null);
    await anchor.click({ force: true }).catch((e) => { out.clickError = String(e).slice(0, 160); });
    await L.tick(h.page, 400);
    const dl = await download;
    if (dl) { const file = await dl.path(); const bytes = fs.readFileSync(file); out.download = { suggestedFilename: dl.suggestedFilename(), bytes: bytes.length, sha256: sha(bytes) }; }
    else out.download = { captured: await h.page.evaluate(() => window.__anchorClicks) };
    return out;
  },
  'carousel-drag': async (h) => {
    await L.setSegmented(h, 'images.mode', 'Carousel'); await L.alignTo(h, 9000); await L.pinCssAnimations(h.page, 700);
    const track = () => h.page.evaluate(() => { const c = document.querySelector('[data-fine-details-carousel]'); const first = c?.querySelector('img'); const b = first?.getBoundingClientRect(); const s = document.querySelector('[data-recraft-native-section]').getBoundingClientRect(); return { firstImageLeft: b ? Math.round((b.x - s.x) * 100) / 100 : null, images: c ? c.querySelectorAll('img').length : 0 }; });
    const out = { before: await track(), canvasOffsetBefore: await offsets(h) };
    const start = await abs(h, '[data-fine-details-carousel]', 0.6, 0.5);
    await drag(h, start, { x: -420, y: 0 }, 21);
    await L.pinCssAnimations(h.page, 700);
    out.afterDrag = await track(); out.canvasOffsetAfterDrag = await offsets(h);
    out._afterDrag = (await L.sceneShot(h)).png;
    return out;
  },
  'prompt-submit': async (h) => {
    const state = () => h.page.evaluate(() => ({ imageState: document.querySelector('[data-fine-details-image-state]')?.getAttribute('data-fine-details-image-state') ?? null, loading: !!document.querySelector('[data-fine-details-loading]'), carousel: !!document.querySelector('[data-fine-details-carousel]'), trail: !!document.querySelector('[data-fine-details-trail]') }));
    const out = { before: await state() };
    const input = h.page.locator('[data-fine-details-prompt-input]').first();
    out.inputTag = await input.evaluate((e) => e.tagName.toLowerCase() + (e.getAttribute('contenteditable') ? '[contenteditable]' : ''));
    out.buttons = await h.page.evaluate(() => [...document.querySelectorAll('[data-fine-details-prompt] button, [data-fine-details-prompt] [role="combobox"]')].map((b) => b.getAttribute('aria-label') || b.textContent.replace(/\s+/g, ' ').trim()));
    await input.click(); await h.page.keyboard.type(' Studio light.'); await L.tick(h.page, 200);
    out.typedValue = await input.evaluate((e) => (e.value ?? e.textContent));
    const submit = h.page.locator('[data-fine-details-prompt] button[type="submit"], [data-fine-details-prompt] button[aria-label*="enerat" i], [data-fine-details-prompt] button[aria-label*="ubmit" i], [data-fine-details-prompt] button[aria-label*="end" i]').first();
    out.submitLabel = await submit.getAttribute('aria-label').catch(() => null);
    await submit.click({ timeout: 5000 }).catch((e) => { out.submitError = String(e).slice(0, 160); });
    await L.tick(h.page, 800); out.after800ms = await state();
    await L.tick(h.page, 4000); out.after4800ms = await state();
    await L.tick(h.page, 6000); out.after10800ms = await state();
    await L.pinCssAnimations(h.page, 700);
    out._after = (await L.sceneShot(h)).png;
    out.storedMode = await values(h, ['images.mode']);
    out.panelMode = (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'images.mode')?.value;
    return out;
  },
  'trail-upload': async (h) => {
    const count = async () => (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'trail.images')?.items;
    const out = { defaultImages: await count() };
    const field = L.ctl(h.page, 'trail.images');
    for (let i = 0; i < 60; i++) { const remove = field.locator('button[aria-label^="Remove "]').first(); if (!(await remove.count())) break; await remove.click(); await L.tick(h.page, 48, 12); }
    out.afterRemovingAll = await count();
    await field.locator('input[type="file"]').first().setInputFiles({ name: 'tall-120x240.png', mimeType: 'image/png', buffer: png(120, 240) });
    await L.tick(h.page, 1500, 30); await L.settleReal(h.page); await L.tick(h.page, 500, 30);
    out.afterUpload = await count();
    out.uploadedItemLabels = await field.locator('button[aria-label^="Remove "]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    const stored = await L.readStorage(h);
    const asset = (stored?.state?.mediaAssets ?? []).find((a) => a.sourceTarget === 'trail.images');
    out.storedAsset = asset ? { fileName: asset.fileName, mimeType: asset.mimeType, size: asset.size ?? null, sourceSize: asset.sourceSize ?? null, position: asset.position ?? null, lifecycle: asset.lifecycle } : null;
    await L.alignTo(h, 12000);
    await pointerPath(h, [[0.2, 0.3], [0.5, 0.65], [0.8, 0.35]]);
    await L.alignTo(h, 13500);
    out.trailCards = await h.page.evaluate((sec) => { const s = document.querySelector(sec).getBoundingClientRect(); return [...document.querySelectorAll('[data-trail-card]')].map((c) => { const img = c.querySelector('img') ?? c; return { w: Math.round(img.offsetWidth * 100) / 100, h: Math.round(img.offsetHeight * 100) / 100 }; }); }, L.SECTION);
    out._trail = (await L.sceneShot(h)).png;
    return out;
  },
  'prompt-flight-run': async (h) => {
    const out = { buttons: (await L.readPanel(h.page)).flatMap((s) => s.controls).find((c) => c.target === 'promptFlight.commands')?.buttons };
    await L.alignTo(h, 2000);
    await L.clickAction(h, 'promptFlight.commands', 'Run');
    await L.alignTo(h, 2700); out.promptAt450ms = await rel(h, '[data-fine-details-prompt]'); out.ghostsAt450ms = await h.page.evaluate(() => document.querySelectorAll('[data-fine-details-prompt-ghost]').length);
    out._midRun = (await L.sceneShot(h)).png;
    await L.alignTo(h, 7000); out.promptAfterRun = await rel(h, '[data-fine-details-prompt]');
    out._afterRun = (await L.sceneShot(h)).png;
    await L.clickAction(h, 'promptFlight.commands', 'Reset'); await L.alignTo(h, 9000);
    out.promptAfterReset = await rel(h, '[data-fine-details-prompt]');
    return out;
  },
  'typing-phrases-collection': async (h) => {
    await L.setSwitch(h, 'prompt.typing.enabled', true);
    const field = L.ctl(h.page, 'prompt.typing.phrases');
    const read = () => field.evaluate((el) => ({ label: el.querySelector('[data-slot="template-field-label-text"]')?.textContent ?? null, buttons: [...el.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent.replace(/\s+/g, ' ').trim()), inputs: [...el.querySelectorAll('input, textarea')].map((i) => (i.getAttribute('aria-label') || i.tagName.toLowerCase()) + '=' + i.value) }));
    const out = { initial: await read() };
    const add = field.locator('button[aria-label*="Add" i]').first();
    await add.click().catch((e) => { out.addError = String(e).slice(0, 160); }); await L.tick(h.page, 300);
    out.afterAdd = await read();
    out.storedAfterAdd = await values(h, ['prompt.typing.phrases']);
    const remove = field.locator('button[aria-label*="Remove" i]').last();
    await remove.click().catch((e) => { out.removeError = String(e).slice(0, 160); }); await L.tick(h.page, 300);
    out.afterRemove = await read();
    await L.alignTo(h, 16000);
    out.promptText = await h.page.locator('[data-fine-details-prompt-input]').first().evaluate((e) => (e.value ?? e.textContent));
    out._typingAt16s = (await L.sceneShot(h)).png;
    return out;
  },
};
runBoth('interactions', EXPERIMENTS, process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });
```

### `schema-diff.cjs`

```js
// Control-by-control diff of the resolved schemas (original toolkit vs latest toolkit).
const fs = require('fs');
const dir = process.argv[2] || 'out';
const A = JSON.parse(fs.readFileSync(`${dir}/schema-orig.json`, 'utf8'));
const B = JSON.parse(fs.readFileSync(`${dir}/schema-new.json`, 'utf8'));
const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x));
const flat = (schema) => { const out = new Map(); for (const s of schema.sections) for (const c of s.controls) out.set(c.target + ' #' + c.controlId, { section: s.id, sectionTitle: s.title, ...c }); return out; };
const a = flat(A), b = flat(B);
const fields = new Set(); for (const m of [a, b]) for (const c of m.values()) for (const k of Object.keys(c)) fields.add(k);
const result = { sections: { original: A.sections.map((s) => ({ id: s.id, title: s.title, controls: s.controls.map((c) => c.controlId) })), rebuilt: B.sections.map((s) => ({ id: s.id, title: s.title, controls: s.controls.map((c) => c.controlId) })) }, onlyInOriginal: [], onlyInRebuilt: [], changed: [], identicalControls: 0, fieldsCompared: [...fields].sort() };
for (const [key, ca] of a) { const cb = b.get(key); if (!cb) { result.onlyInOriginal.push(ca); continue; }
  const diffs = {}; for (const f of fields) { if (stable(ca[f]) !== stable(cb[f])) diffs[f] = { original: ca[f] ?? null, rebuilt: cb[f] ?? null }; }
  if (Object.keys(diffs).length) result.changed.push({ target: ca.target, controlId: ca.controlId, section: ca.section, differences: diffs }); else result.identicalControls++; }
for (const [key, cb] of b) if (!a.has(key)) result.onlyInRebuilt.push(cb);
const top = {}; for (const k of ['identity', 'canvas', 'toolbar', 'persistence', 'settingsTransfer', 'modulePlan']) if (stable(A[k]) !== stable(B[k])) top[k] = { original: A[k] ?? null, rebuilt: B[k] ?? null };
result.appLevel = top;
const va = A.initialState.values, vb = B.initialState.values; const vdiff = {};
for (const k of new Set([...Object.keys(va), ...Object.keys(vb)])) if (stable(va[k]) !== stable(vb[k])) vdiff[k] = { original: va[k] ?? '(absent)', rebuilt: vb[k] ?? '(absent)' };
result.initialValueDifferences = vdiff;
const ma = A.initialState.mediaAssets, mb = B.initialState.mediaAssets; const mk = new Set(); for (const x of [...ma, ...mb]) for (const k of Object.keys(x)) mk.add(k);
result.mediaAssetFieldDifferences = { count: [ma.length, mb.length], fieldsOnlyInOriginal: [...mk].filter((k) => ma.some((x) => k in x) && !mb.some((x) => k in x)), fieldsOnlyInRebuilt: [...mk].filter((k) => mb.some((x) => k in x) && !ma.some((x) => k in x)), firstOriginal: ma[0], firstRebuilt: mb[0] };
fs.writeFileSync(`${dir}/schema-diff.json`, JSON.stringify(result, null, 1));
console.log('identical controls', result.identicalControls, 'changed', result.changed.length, 'only orig', result.onlyInOriginal.map((c) => c.target + '#' + c.controlId), 'only new', result.onlyInRebuilt.map((c) => c.target + '#' + c.controlId));
const byField = {}; for (const c of result.changed) for (const f of Object.keys(c.differences)) (byField[f] ??= []).push(c.target);
for (const [f, t] of Object.entries(byField)) console.log(' field', f, t.length, t.slice(0, 6).join(', '));
console.log('app-level', JSON.stringify(top).slice(0, 1500));
console.log('initial values diff', JSON.stringify(vdiff));
console.log('media', JSON.stringify(result.mediaAssetFieldDifferences).slice(0, 900));
```

### `schema-dump.tmp.test.ts`

Drop into `src/app/` of either app, run `DUMP_OUT=<file> npx vitest run src/app/<name>`, delete it again.

```ts
// Dumps the RESOLVED schema of the app it is dropped into (works on both toolkit generations).
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { createToolcraftState } from "@/toolcraft/runtime";
import { appSchema } from "./app-schema";

it("dump resolved schema", () => {
  const sections = (appSchema.panels.controls?.sections ?? []).map((section) => ({
    id: (section as { id?: string }).id ?? null,
    title: section.title ?? null,
    layoutGroups: (section as { layoutGroups?: unknown }).layoutGroups ?? null,
    controls: Object.entries(section.controls).map(([controlId, control]) => ({ controlId, ...(control as Record<string, unknown>) })),
  }));
  const state = createToolcraftState(appSchema) as unknown as Record<string, unknown>;
  const schema = appSchema as unknown as Record<string, unknown>;
  writeFileSync(process.env.DUMP_OUT!, JSON.stringify({
    identity: schema.identity, canvas: schema.canvas, toolbar: schema.toolbar, persistence: schema.persistence,
    settingsTransfer: schema.settingsTransfer ?? null, assembly: schema.assembly ?? null,
    modulePlan: schema.modulePlan ? { modules: (schema.modulePlan as { modules: { id: string }[] }).modules.map((m) => m.id), capabilities: (schema.modulePlan as { capabilities: { capabilityId: string }[] }).capabilities.map((c) => c.capabilityId) } : null,
    mediaDefaults: ((schema.media as { defaultAssets?: Record<string, unknown>[] })?.defaultAssets ?? []).map((a) => ({ ...a, dataUrl: typeof a.dataUrl === "string" ? `<${a.dataUrl.length} chars>` : undefined })),
    sections,
    initialState: { values: state.values, canvas: state.canvas, panels: state.panels, mediaAssets: (state.mediaAssets as Record<string, unknown>[]).map((a) => ({ ...a, resourceRef: typeof a.resourceRef === "string" ? a.resourceRef.slice(0, 40) : a.resourceRef })) },
  }, null, 1));
});
```

