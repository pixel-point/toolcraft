# WIP notes — prism-flow rebuilt on the latest Toolcraft toolkit

Stopped early on request (2026-11-30). This file is the handoff: what exists, what was
measured, what is left, and the traps. Everything below was measured in the cloud
container (Linux, node v22.23.5, npm 10.9.9, headless Chromium 1243 with SwiftShader);
where something did not run, it says so.

## State in one paragraph

`overlay/` + `removed.txt` + `assemble.sh` give a working app: the starter's toolkit byte
for byte plus the adapted prism-flow product. It type-checks (only the two known toolkit
errors), builds with `vite build`, runs in the browser, and its default frame matches the
original within 2/255 after compositing on the Background colour. NOT done: the full
original-vs-rebuilt comparison run, `REBUILD-REPORT.md`, `compare/`, the new Decision
Trail entry in the worklog, and the verification of a fresh assembly (install + checks).

## Done

1. Baselines (kept in the session only, numbers below).
2. Product adapted to the latest contracts, all in product files, no toolkit edit:
   - `src/app/app-schema.ts`: `defineToolcraft({ defaults, base, modules })`; `export`,
     `panels.timeline`, `persistence.{key,version,include}`, `settingsTransfer.appId`
     removed; `timelineModule({ defaultDurationSeconds: 60, mode: "playback" })` and
     `imageExportModule()`; `settingsTransfer.fileName` and the panel title kept.
   - `src/app/app-composition.tsx`: `composeToolcraftApp(appSchema, { renderer, scene })`;
     `modelPresentation: { mode: "runtime" }` dropped; `sceneBoundsProvider` now answers
     the centred artboard rect in finite mode (the old runtime never asked the provider in
     finite mode and handed `{0,0,w,h}` itself) and the old fixed 1920×1080 (circle:
     1080×1080) rect in Infinity.
   - `dispersion-schema-sections.ts`: authored Image Export section and export action
     deleted (module-owned); `semanticGroup` on the four custom colours (the latest runtime
     pairs adjacent colours only inside one semantic group; the old one paired any two).
   - `dispersion-masks-schema.ts`: `min/max/step` removed from the mask Center vector (the
     closed vector schema has no such fields; the old vector control never read them).
   - `dispersion-pipeline.ts`: `gpu` execution semantics and `sceneBounds: intrinsic` on
     the two GPU passes.
   - `dispersion-renderer.tsx` / `dispersion-export.ts`: transparent foreground only.
     `shouldIncludeToolcraftPreviewBackground` is gone; the preview no longer paints a
     CSS background; with Background on the sheet is keyed against the Background colour
     (the product's existing remove-backdrop path, previously used only in Infinity) in
     finite mode and in export too; export no longer `clearRect`s / fills (runtime owns
     the artifact background); `signal.throwIfAborted()` added.
   - `app-acceptance-data.ts` (+ masks / lens acceptance files): browser descriptors
     `{ file, testName, budget }`, `selectionScope`, `finiteSelectors`, `exportIntent.svg`,
     `referenceInputs: []`, inventory entry `runtime.image-export`, Background entry under
     its own `background` id, row id `canvas.infinity.mode-continuity-and-restoration`.
   - `app-performance.ts`: `rendererTechnique.gpu` (webgl / three for preview and export);
     the product "dispersion-background" layer removed (runtime owns the background).
   - Archived draft modules (`dispersion-section-inventory.ts`,
     `dispersion-interaction-ownership.ts`, `dispersion-video-reference-study.ts`) only got
     the fields needed to keep compiling; the video study keeps a local type.
   - `package.json`: starter's + `@paper-design/shaders` and `@paper-design/shaders-react`
     at 0.0.80 (the example's lockfile version). `cmdk` not added.
   - e2e product files type-adapted (zoom helper options, `expectedSize` by mode, Space-held
     pan through the protected helper, observed continuity transitions for the new mode
     proof, `test.setTimeout` removed).
3. Legacy worklog imported with `node scripts/toolcraft-journal.mjs import`
   (`docs/agent-journal/**` in the overlay; the worklog itself is byte-identical to the
   example's).
4. `assemble.sh` written and tried: `diff -rq starter <assembled>` lists 43 lines, all
   product: 34 "Only in <assembled>", 1 "Only in starter" (`src/app/app-schema.test.ts`),
   8 differing files (`docs/toolcraft/agent-worklog.md`, `e2e/app-kernel-benchmarks.ts`,
   `e2e/app-performance-path-adapters.ts`, `package.json`, `src/app/app-acceptance-data.ts`,
   `app-composition.tsx`, `app-performance.ts`, `app-schema.ts`).

## Not carried from the example (decided)

`toolcraft-release.json` (signed gallery release descriptor of the old workflow files),
`scripts/demo-deployment.test.mjs` and `scripts/gallery-feature-catalog.json` (scripts/ is
toolkit; the test asserts the old identity), `docs/toolcraft/gallery-migration-notes.json`
(the latest integrity contract allows no extra file under docs/toolcraft),
`src/app/app-verification-impact.json` (its only reader, `scripts/toolcraft-verification-impact.mjs`,
does not exist in the latest toolkit), `src/app/app-schema.test.ts` (old template test),
`.gitignore`, `package-lock.json`, `cmdk`.

## Checks that ran, with results

Original (`examples/prism-flow`, `npm ci`, its own vitest): 398 passed, 4 failed (402):
1. `app-acceptance.product-worklog.test.ts` › replace the starter worklog… : 60 errors.
2. `app-performance.gates.test.ts` › maps every product production module… : in this
   container "No free port found at or above 3002" (no IPv6); with
   `TOOLCRAFT_RESOLVED_TEST_PORT` set it times out at 5 s; with a 180 s timeout the real
   cause shows: "Verification impact owner at index 3.acceptanceIds must not contain
   duplicates." (`src/app/app-verification-impact.json`).
3. `app-performance.lifecycle.test.ts` › publishes separate… : `verify:delivery` is the
   gallery script.
4. `app-performance.lifecycle.test.ts` › documents adaptive delivery routing… : docs
   contain "Tier N".
Original `vite build`: OK.

Pristine starter (fresh `npm install`): `tsc -p tsconfig.json --noEmit` exactly the two
known errors (`timeline-keyframe-row.tsx(326,21)`, `timeline-panel.tsx(391,7)`);
`check-toolcraft-integrity.mjs --platform-only` passed (877 files);
`check-toolcraft-docs.mjs` passed; `vitest run src` 711 passed, 9 skipped, 0 failed.

Rebuilt (working copy identical to a fresh assembly, deps installed there):
- `tsc`: only the two known errors (last run before three small declaration edits; the
  vitest run after them compiles).
- `vitest run src`: 717 passed, 9 skipped, 3 failed (729):
  - `app-acceptance.product-worklog.test.ts` (45 errors, all on the legacy history; the
    original fails the same test) — left alone;
  - `app-acceptance.base-coverage.test.ts` ×2 ("requires acceptance coverage for every
    visible schema control", "requires generated product apps to publish a control section
    inventory"): `validateProductAcceptanceCoverage()` returns 8 errors, kept on purpose
    (see "Open decisions"). NEW relative to the original.
- `check-toolcraft-integrity.mjs --platform-only`: passed (877 files).
- `check-toolcraft-integrity.mjs` (full): "Maximum call stack size exceeded", exit 1.
- `check-toolcraft-code-health.mjs`: `RangeError: Maximum call stack size exceeded` at
  `childEntries` (`scripts/toolcraft-dom-type-children.mjs:88`); with
  `node --stack-size=60000` it segfaults (exit 139). No findings obtainable.
- `check-toolcraft-docs.mjs`: passed.
- `vite build`: OK (before the last three small edits).
- Browser, defaults at timeline 0, 1440×900, dpr 1, zoom 100 %: canvas backing 3840×2160
  on both sides. Original canvas is opaque (product painted the background); rebuilt canvas
  is a transparent foreground (0 px fully opaque). Composited on #E6E6E6: max channel
  difference 2, mean 0.197; 54.8 % identical, 45.2 % differ by 1, 1231 px by 2.
- Storage key: `toolcraft:prism-flow:state:v1` → `toolcraft:toolcraft:state:v2`; document
  title "Prism Flow" → "Toolcraft" (panel title stays "Prism Flow").
- Static panel comparison: appendix A (74 controls → 75; 14 with a differing field).

## Open decisions (need the owner; nothing was papered over)

1. The latest acceptance refuses six product labels (verbatim):
   - `Masks / items visible label "Masks" duplicates section title "Masks". Set label: false…`
   - `Spectrum / spectrum visible label "Spectrum" duplicates section title "Spectrum". …`
   - `Spectrum / customColorA..D uses visible label "Color 1".."Color 4" for one of multiple sibling colors. Set label: false when the colors form one shared bank, or use a distinct user-facing role…`
   Both rules are new in the latest toolkit. Labels were KEPT (the product's look).
2. The latest toolkit reserves `masks.items` for its new built-in `masksModule()`
   (`toolcraftMaskTargets`), and its capability proof refuses the product's own collection:
   `Acceptance "dispersion.masks.items" claims foreground.soft-ellipses proof but that capability is absent.`
   (also for `dispersion.masks.items.properties`). Only the acceptance layer keys on the
   name; the runtime does not. Ways out: rename the product target (embedder-visible),
   adopt `masksModule()` (different model: position / radius / stretch / rotation / feather /
   opacity / active / edge metric, 16 items, keyed ids, "Apply" / "Show guides"), or change
   the toolkit. Target KEPT.
   With 1 and 2 changed the two base-coverage tests would pass (not measured).
3. Infinity: the product moves its single canvas into `scene.infiniteCanvasContent`
   (unbounded preview, an explicit owner request in its worklog, iteration 41). The latest
   mode proof (`expectToolcraftInfinityCanvasModeEvidence`) expects the product host and
   output node to survive the toggle; the product recreates its canvas. Kept; expected to
   fail that browser proof (not run).
4. Frame shape (Rounded / Circle) no longer clips the Background: the runtime's finite
   background layer and export fill cover the whole artboard, the product can only mask
   its own light field. Default shape is Rectangle, so defaults are unaffected. Not yet
   measured in the browser.

## Not started / half done — exact next steps

1. Serve both builds (`node serve.mjs examples/prism-flow/dist 4101`, same for the
   assembled app's `dist` on 4102) and run `node compare-side.cjs original <dir>` and
   `node compare-side.cjs rebuilt <dir>` (appendix B; written, syntax-checked, NOT yet run
   end to end), then `node diff-tool.cjs <origDir> <rebuiltDir> <outDir>`.
   Still to add: settings import across the two sides (helper `importSettings` exists),
   the live-demo check of https://toolcraft.sh/demos/prism-flow.
2. Add ONE new Decision Trail entry for this rebuild to
   `overlay/docs/toolcraft/agent-worklog.md` (full field list, `Performance intent:
   ordinary-product-work` alone on its line); leave the history untouched.
3. Fresh assembly: `assemble.sh <dir>`, `npm install`, then `npx tsc -p tsconfig.json
   --noEmit`, `npx vitest run src`, `node scripts/check-toolcraft-integrity.mjs
   --platform-only`, `node scripts/check-toolcraft-docs.mjs`, `npx vite build`,
   `npm run build` (expected to stop at tsc: relevant for `vercel.json`'s build command),
   `diff -rq starter <dir>`.
4. Write `REBUILD-REPORT.md` and `compare/` (< 15 MB), remove this file, final commit.
5. Optionally run a few product Playwright tests
   (`TOOLCRAFT_RESOLVED_TEST_PORT=<port> npx playwright test e2e/product-dispersion.spec.ts -g "<name>" --trace off`).

## Traps

- The container has no IPv6: the toolkit's `findAvailablePort` needs `::1` and fails with
  "No free port found at or above 3002". `TOOLCRAFT_RESOLVED_TEST_PORT=<port>` bypasses it
  (both toolkit generations honour it).
- No GPU: SwiftShader needs about 10 s per 3840×2160 frame; page load to "paused" takes
  about 2 minutes while the timeline plays. Pause first, then lower the cost with the
  toolbar "Zoom out" (backing = frame × dpr × Resolution scale × zoom) on both sides alike.
- `require("playwright")` works only from CommonJS (`.cjs`); `rsync` is not installed.
- Sliders are `input[type=range]`; the reset button is "Reset controls"; mask buttons are
  "Add mask" / "Remove mask"; pause is "Pause playback"; time zero = Home on the
  "Playback position" slider (enable the Timeline switch first).
- Both toolkits import settings through a detached `<input type=file>` `.click()`, alert
  on refusal and download through `URL.createObjectURL` + anchor `.click()`: patch all
  three before the app boots (done in `lib.cjs`).
- A mouse drag pans only with Space held on the latest runtime.
- `vitest run src` also matches `e2e/fixtures/**/src/**` (skipped tests in the counts).
- To print what the meta-tests refuse, a temporary `src/app/zz-diag.test.ts` calling
  `validateProductAcceptanceCoverage()`, `validateToolcraftPerformanceCoverage(...)` and
  `getAgentWorklogValidationErrors(...)` is the quickest way (delete it afterwards).
- The ad-hoc e2e typecheck (`.toolcraft/scratch/tsconfig.product-e2e.json` extending the
  app tsconfig) reports `ToolcraftBrowserAction<"reload">` errors in the toolkit's own e2e
  files too; that one is a config artefact, not a product error.

## Appendix A — static panel comparison (resolved schema, original vs rebuilt)

### Panel schema: original vs rebuilt (resolved `appSchema.panels.controls.sections`)

Controls: original 74, rebuilt 75; with at least one differing field: 14.

#### Sections in order

| # | original id | original title | rebuilt id | rebuilt title |
|---|---|---|---|---|
| 1 | runtime.setup | Setup | runtime.defaults | Defaults |
| 2 | frame | Frame | runtime.setup | Settings |
| 3 | masks | Masks | frame | Frame |
| 4 | dispersion-field-foundation | Dispersion Field — Foundation | masks | Masks |
| 5 | dispersion-field-shaping | Dispersion Field — Shaping | dispersion-field-foundation | Dispersion Field — Foundation |
| 6 | effect-placement | Effect Placement | dispersion-field-shaping | Dispersion Field — Shaping |
| 7 | effect-style | Effect Style | effect-placement | Effect Placement |
| 8 | lens-distortion-sampling | Lens Distortion — Sampling | effect-style | Effect Style |
| 9 | lens-distortion-warp | Lens Distortion — Warp | lens-distortion-sampling | Lens Distortion — Sampling |
| 10 | lens-distortion-texture | Lens Distortion — Texture | lens-distortion-warp | Lens Distortion — Warp |
| 11 | color | Spectrum | lens-distortion-texture | Lens Distortion — Texture |
| 12 | color-balance | Color Balance | color | Spectrum |
| 13 | motion | Motion | color-balance | Color Balance |
| 14 | image-export | Image Export | motion | Motion |
| 15 | runtime.export | Export | runtime.image-export | Image Export |
| 16 | — | — | runtime.export | Export |

#### Every control

| section (rebuilt) | target | type | label | default | min | max | step | unit | options | condition | same? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Defaults | `runtime.settingsTransfer` | settingsTransfer | False | — | — | — | — | — | — | always | **sectionId; sectionTitle** |
| Settings | `export.includeBackground` | switch | Background | True | — | — | — | — | — | always | **sectionTitle** |
| Settings | `canvas.infinity` | switch | Infinity canvas | False | — | — | — | — | — | always | **sectionTitle** |
| Settings | `appearance.background` | color | Background color | #E6E6E6 | — | — | — | — | — | always | **sectionTitle** |
| Settings | `canvas.aspectRatio` | aspectRatio | Aspect ratio | {"height": 9, "mode": "preset", "value": "16:9", "width": 16} | — | — | — | — | — | canvas.infinity equals=false | **sectionTitle** |
| Settings | `canvas.size.width` | text | Canvas width | 1920 | — | — | — | — | — | canvas.infinity equals=false | **sectionTitle** |
| Settings | `canvas.size.height` | text | Canvas height | 1080 | — | — | — | — | — | canvas.infinity equals=false | **sectionTitle** |
| Settings | `canvas.renderScale` | slider | Resolution scale | 2 | 1 | 2 | 0.25 | — | — | always | **sectionTitle** |
| Settings | `panels.timeline.extended` | switch | Timeline | False | — | — | — | — | — | always | **sectionTitle** |
| Frame | `frame.shape` | segmented | Shape | rect | — | — | — | — | Rectangle=rect, Rounded=rounded, Circle=circle | always | same |
| Frame | `frame.cornerRadius` | slider | Corner radius | 12 | 0 | 50 | 1 | % | — | frame.shape equals="rounded" | same |
| Masks | `masks.items` | collectionActions | Masks | [] | — | — | — | — | — | always | **itemControls** |
| Masks | `masks.enabled` | switch | Apply masks | True | — | — | — | — | — | always | same |
| Masks | `masks.preview` | switch | Show masks | False | — | — | — | — | — | always | same |
| Dispersion Field — Foundation | `dispersion.mode` | select | Field mode | central | — | — | — | — | Central=central, Edge Glass=edge, Halo=halo, Diagonal=diagonal, Ripple=ripple | always | same |
| Dispersion Field — Foundation | `dispersion.position` | slider | Position | 48 | 0 | 100 | 1 | % | — | always | same |
| Dispersion Field — Foundation | `dispersion.inset` | slider | Frame margin | 13 | 0 | 40 | 1 | % | — | always | same |
| Dispersion Field — Foundation | `dispersion.height` | slider | Thickness | 40 | 4 | 72 | 1 | % | — | always | same |
| Dispersion Field — Foundation | `dispersion.refraction` | slider | Refraction | 36 | 0 | 80 | 1 | % | — | always | same |
| Dispersion Field — Foundation | `dispersion.spread` | slider | Spread | 62 | 4 | 100 | 1 | % | — | always | same |
| Dispersion Field — Shaping | `dispersion.softness` | slider | Sample spread | 70 | 0 | 100 | 1 | % | — | always | same |
| Dispersion Field — Shaping | `dispersion.chromaSplit` | slider | Chromatic split | 14 | 0 | 100 | 1 | % | — | always | same |
| Dispersion Field — Shaping | `dispersion.bend` | slider | Tilt | 48 | 0 | 100 | 1 | % | — | always | same |
| Dispersion Field — Shaping | `dispersion.curve` | select | Curve | line | — | — | — | — | Line=line, Valley=valley, Arch=arch, S-curve=scurve, Drape=drape, Cradle=cradle | always | same |
| Dispersion Field — Shaping | `dispersion.curveDepth` | slider | Curve depth | 0 | 0 | 100 | 1 | % | — | always | same |
| Dispersion Field — Shaping | `dispersion.shading` | slider | Shading | 0 | 0 | 100 | 1 | % | — | always | same |
| Effect Placement | `effect.mode` | select | Effect | sparkle | — | — | — | — | Sparkle=sparkle, Grain Gradient=grain | always | same |
| Effect Placement | `effect.area` | select | Area | all | — | — | — | — | Whole wave=all, Core=core, Glow=glow, Color bands=bands, Veil=veil | always | same |
| Effect Placement | `effect.grain.distribution` | select | Distribution | screen | — | — | — | — | Screen=screen, Surface=surface | effect.mode equals="grain" | same |
| Effect Style | `dispersion.sparkle` | slider | Sparkle amount | 0 | 0 | 100 | 1 | % | — | effect.mode equals="sparkle" | same |
| Effect Style | `effect.sparkle.size` | slider | Size | 50 | 0 | 100 | 1 | % | — | effect.mode equals="sparkle" | same |
| Effect Style | `effect.sparkle.twinkle` | slider | Twinkle | 0 | 0 | 100 | 1 | % | — | effect.mode equals="sparkle" | same |
| Effect Style | `effect.grain.amount` | slider | Grain amount | 50 | 0 | 100 | 1 | % | — | effect.mode equals="grain" | same |
| Effect Style | `effect.grain.scale` | slider | Scale | 50 | 0 | 100 | 1 | % | — | effect.mode equals="grain" | same |
| Effect Style | `effect.grain.softness` | slider | Softness | 50 | 0 | 100 | 1 | % | — | effect.mode equals="grain" | same |
| Effect Style | `effect.grain.distortion` | slider | Distortion | 50 | 0 | 100 | 1 | % | — | effect.mode equals="grain" | same |
| Effect Style | `effect.grain.drift` | slider | Drift | 35 | 0 | 100 | 1 | % | — | effect.mode equals="grain" | same |
| Lens Distortion — Sampling | `lens.enabled` | switch | Effect | False | — | — | — | — | — | always | same |
| Lens Distortion — Sampling | `lens.spread` | slider | Spread | 0.97 | 0 | 1 | 0.01 | — | — | lens.enabled equals=true | same |
| Lens Distortion — Sampling | `lens.bias` | slider | Bias | 1 | -1 | 1 | 0.01 | — | — | lens.enabled equals=true | same |
| Lens Distortion — Sampling | `lens.angle` | slider | Angle | 2 | 0 | 360 | 1 | ° | — | lens.enabled equals=true | same |
| Lens Distortion — Sampling | `lens.perspective` | slider | Perspective | 0.1 | 0 | 1 | 0.01 | — | — | lens.enabled equals=true | same |
| Lens Distortion — Sampling | `lens.count` | slider | Count | 35 | 2 | 50 | 1 | — | — | lens.enabled equals=true | same |
| Lens Distortion — Sampling | `lens.dispersion` | slider | Dispersion | 0 | 0 | 1 | 0.01 | — | — | lens.enabled equals=true | same |
| Lens Distortion — Warp | `lens.dispersionShift` | slider | Dispersion shift | 0.11 | -1 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Warp | `lens.dispersionColor` | slider | Dispersion color | 0.6 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Warp | `lens.focusCenter` | slider | Focus center | 0.8 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Warp | `lens.focusEdges` | slider | Focus edges | 1 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Warp | `lens.swirl` | slider | Swirl | -0.14 | -1 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Warp | `lens.lensBulge` | slider | Lens bulge | 0 | -1 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Warp | `lens.lensCircle` | slider | Lens circle | 0 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.noise` | slider | Noise | 0 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.noiseFrequency` | slider | Noise frequency | 0.25 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.noiseOffset` | slider | Noise offset | 0 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.grainMixer` | slider | Grain mixer | 0 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.grainOverlay` | slider | Grain overlay | 0 | 0 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.imageX` | slider | Image X | 0 | -1 | 1 | 0.01 | — | — | always | same |
| Lens Distortion — Texture | `lens.imageY` | slider | Image Y | 0 | -1 | 1 | 0.01 | — | — | always | same |
| Spectrum | `dispersion.spectrum` | select | Spectrum | prism | — | — | — | — | Prism=prism, Aurora=aurora, Sunset=sunset, Ice=ice, Porcelain=porcelain, Dusk=dusk, Mono=mono, Custom=custom | always | same |
| Spectrum | `dispersion.customColorA` | color | Color 1 | #C2C2CC | — | — | — | — | — | dispersion.spectrum equals="custom" | same |
| Spectrum | `dispersion.customColorB` | color | Color 2 | #3E4A8C | — | — | — | — | — | dispersion.spectrum equals="custom" | same |
| Spectrum | `dispersion.customColorC` | color | Color 3 | #C2C2CC | — | — | — | — | — | dispersion.spectrum equals="custom" | same |
| Spectrum | `dispersion.customColorD` | color | Color 4 | #BCB69E | — | — | — | — | — | dispersion.spectrum equals="custom" | same |
| Spectrum | `dispersion.intensity` | slider | Saturation | 86 | 0 | 100 | 1 | % | — | always | same |
| Spectrum | `dispersion.glow` | slider | Glow | 43 | 0 | 100 | 1 | % | — | always | same |
| Color Balance | `dispersion.colorBalance` | vector | Balance | {"x": 0, "y": 0} | — | — | — | — | — | always | same |
| Motion | `motion.flow` | slider | Speed | 60 | 0 | 100 | 1 | % | — | always | same |
| Motion | `motion.undulation` | slider | Wobble | 42 | 0 | 100 | 1 | % | — | always | same |
| Motion | `motion.detail` | slider | Secondary motion | 38 | 0 | 100 | 1 | % | — | always | same |
| Motion | `motion.shimmer` | slider | Light travel | 80 | 0 | 100 | 1 | % | — | always | same |
| Motion | `motion.seed` | slider | Phase | 31 | 0 | 100 | 1 | % | — | always | same |
| Image Export | `export.image.format` | select | Format | png | — | — | — | — | PNG=png, JPG=jpg | always | **sectionId; controlId** |
| Image Export | `export.image.resolution` | select | Resolution | 4k | — | — | — | — | 2K=2k, 4K=4k, 8K=8k | always | **sectionId; controlId** |
| Export | `actions.output` | panelActions | — | — | — | — | — | — | — | always | **label** |
| Settings | `canvas.workspaceBackground` | select | Workspace | dots | — | — | — | — | Blanc=blanc, Dots=dots | always | **only in rebuilt** |

#### Differences

##### `runtime.settingsTransfer`
- `sectionId`: original runtime.setup → rebuilt runtime.defaults
- `sectionTitle`: original Setup → rebuilt Defaults

##### `export.includeBackground`
- `sectionTitle`: original Setup → rebuilt Settings

##### `canvas.infinity`
- `sectionTitle`: original Setup → rebuilt Settings

##### `appearance.background`
- `sectionTitle`: original Setup → rebuilt Settings

##### `canvas.aspectRatio`
- `sectionTitle`: original Setup → rebuilt Settings

##### `canvas.size.width`
- `sectionTitle`: original Setup → rebuilt Settings

##### `canvas.size.height`
- `sectionTitle`: original Setup → rebuilt Settings

##### `canvas.renderScale`
- `sectionTitle`: original Setup → rebuilt Settings

##### `panels.timeline.extended`
- `sectionTitle`: original Setup → rebuilt Settings

##### `masks.items`
- `itemControls`: original {"center": {"type": "vector", "label": "Center", "defaultValue": {"x": 0, "y": 0}, "min": -1, "max": 1, "step": 0.01, "coordinateMode": "screen", "xLabel": "X", "yLabel": "Y", "description": "Moves the mask center in screen coordinates."}, "width": {"type": "slider", "label": "Width", "defaultValue": 40, "min": 2, "max": 200, "step": 1, "unit": "%", "description": "Sets the ellipse diameter along its local X axis."}, "height": {"type": "slider", "label": "Height", "defaultValue": 40, "min": 2, "max": 200, "step": 1, "unit": "%", "description": "Sets the ellipse diameter along its local Y axis."}, "rotation": {"type": "slider", "label": "Rotation", "defaultValue": 0, "min": -90, "max": 90, "step": 1, "unit": "°", "description": "Rotates the ellipse around its center."}, "blur": {"type": "slider", "label": "Blur", "defaultValue": 20, "min": 0, "max": 100, "step": 1, "unit": "%", "description": "Softens the mask boundary around the ellipse edge."}} → rebuilt {"center": {"type": "vector", "label": "Center", "defaultValue": {"x": 0, "y": 0}, "coordinateMode": "screen", "xLabel": "X", "yLabel": "Y", "description": "Moves the mask center in screen coordinates."}, "width": {"type": "slider", "label": "Width", "defaultValue": 40, "min": 2, "max": 200, "step": 1, "unit": "%", "description": "Sets the ellipse diameter along its local X axis."}, "height": {"type": "slider", "label": "Height", "defaultValue": 40, "min": 2, "max": 200, "step": 1, "unit": "%", "description": "Sets the ellipse diameter along its local Y axis."}, "rotation": {"type": "slider", "label": "Rotation", "defaultValue": 0, "min": -90, "max": 90, "step": 1, "unit": "°", "description": "Rotates the ellipse around its center."}, "blur": {"type": "slider", "label": "Blur", "defaultValue": 20, "min": 0, "max": 100, "step": 1, "unit": "%", "description": "Softens the mask boundary around the ellipse edge."}}

##### `export.image.format`
- `sectionId`: original image-export → rebuilt runtime.image-export
- `controlId`: original format → rebuilt imageFormat

##### `export.image.resolution`
- `sectionId`: original image-export → rebuilt runtime.image-export
- `controlId`: original resolution → rebuilt imageResolution

##### `actions.output`
- `label`: original False → rebuilt —

##### `canvas.workspaceBackground`
- only in rebuilt: section “Settings”, type select, label Workspace, default dots, options ["Blanc=blanc", "Dots=dots"], condition always

#### Top-level schema differences

- `identity`: original {"id": "prism-flow", "title": "Prism Flow"} → rebuilt {"id": "toolcraft", "title": "Toolcraft"}
- `persistence`: original {"additionalValueTargets": [], "include": ["canvas", "panels", "timeline", "values"], "key": "toolcraft:prism-flow:state:v1", "storage": "localStorage", "version": 9} → rebuilt {"additionalValueTargets": [], "include": ["canvas", "panels", "timeline", "values"], "key": "toolcraft:toolcraft:state:v2", "storage": "localStorage", "version": 2}
- `settingsTransfer`: original {"additionalValueTargets": [], "appId": "prism-flow", "enabled": true, "fileName": "prism-flow-settings.json", "mode": "auto"} → rebuilt {"additionalValueTargets": [], "appId": "toolcraft", "enabled": true, "fileName": "prism-flow-settings.json", "mode": "auto"}
- `canvas`: original {"enabled": true, "renderScale": {"defaultValue": 2, "max": 2, "min": 1, "step": 0.25, "enabled": true}, "size": {"height": 1080, "unit": "px", "width": 1920}, "sizing": {"mode": "editable-output"}, "upload": false, "draggable": true, "sizeSource": "app"} → rebuilt {"enabled": true, "renderScale": {"defaultValue": 2, "max": 2, "min": 1, "step": 0.25, "enabled": true}, "size": {"height": 1080, "unit": "px", "width": 1920}, "sizing": {"mode": "editable-output"}, "upload": false, "infinityBackgroundPolicy": "optional", "draggable": true, "sizeSource": "app"}
- `panels.controls.title`: original Prism Flow → rebuilt Prism Flow
- `export`: original {"png": {"background": "include"}} → rebuilt {"png": {"background": "include"}}
- `modulePlan.modules`: original — → rebuilt ["image-export", "timeline"]

## Appendix B — comparison tooling (session scratch files, kept here so they are not lost)

### `serve.mjs`

```
// Minimal static server with SPA fallback: node serve.mjs <dir> <port>
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const [dir, port] = [path.resolve(process.argv[2]), Number(process.argv[3])];
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml",
  ".wasm": "application/wasm", ".bin": "application/octet-stream", ".ico": "image/x-icon",
};
http.createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  let file = path.join(dir, decodeURIComponent(url.pathname));
  if (!file.startsWith(dir)) { response.writeHead(403).end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dir, "index.html");
  response.writeHead(200, {
    "content-type": types[path.extname(file)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  fs.createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`serving ${dir} on http://127.0.0.1:${port}`));
```

### `lib.cjs`

```
// Shared driver helpers for the original (old toolkit) and the rebuilt (latest toolkit) builds.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const TARGETS = { original: "http://127.0.0.1:4101/", rebuilt: "http://127.0.0.1:4102/" };
const CANVAS = 'canvas[data-dispersion-canvas="true"]';

async function launch() {
  return chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
}

// Patches required before the app boots: alert blocks the page on a refused
// settings import, the hidden file input click opens a native chooser, and
// downloads go through object URLs.
const INIT_SCRIPT = () => {
  window.__alerts = [];
  window.alert = (message) => { window.__alerts.push(String(message)); };
  window.__fileInputClicks = [];
  const originalClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function patchedClick() {
    if (this.type === "file") {
      window.__lastFileInput = this;
      window.__fileInputClicks.push({ accept: this.accept, multiple: this.multiple });
      return;
    }
    return originalClick.call(this);
  };
  window.__downloads = [];
  const originalCreate = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (object) => {
    const url = originalCreate(object);
    if (object instanceof Blob) {
      const entry = { url, type: object.type, size: object.size, name: null, dataUrl: null };
      window.__downloads.push(entry);
      const reader = new FileReader();
      reader.onload = () => { entry.dataUrl = reader.result; };
      reader.readAsDataURL(object);
    }
    return url;
  };
  const originalAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function patchedAnchorClick() {
    if (this.download) {
      const entry = window.__downloads.find((item) => item.url === this.href);
      if (entry) entry.name = this.download;
      return; // captured; no real download
    }
    return originalAnchorClick.call(this);
  };
};

async function open(browser, name, options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport ?? { width: 1440, height: 900 },
    deviceScaleFactor: options.deviceScaleFactor ?? 1,
  });
  await context.addInitScript(INIT_SCRIPT);
  const page = await context.newPage();
  page.setDefaultTimeout(120_000);
  const logs = [];
  page.on("console", (m) => {
    const text = m.text();
    if (/GPU stall due to ReadPixels|KHR_parallel_shader_compile/.test(text)) return;
    logs.push(`[${m.type()}] ${text}`.slice(0, 600));
  });
  page.on("pageerror", (e) => logs.push(`[pageerror] ${String(e).slice(0, 1200)}`));
  await page.goto(TARGETS[name], { waitUntil: "networkidle" });
  await page.locator(CANVAS).waitFor({ state: "attached" });
  await page.waitForFunction(
    (sel) => document.querySelector(sel)?.dataset.dispersionEngine === "webgl2" &&
      document.querySelector(sel)?.dataset.dispersionProgress !== undefined,
    CANVAS,
  );
  return { context, page, logs, name };
}

async function pause(page) {
  const button = page.getByRole("button", { name: "Pause playback", exact: true });
  if ((await button.count()) === 1) await button.click({ force: true });
  await page.getByRole("button", { name: "Play playback", exact: true }).waitFor();
}

async function ensureTimeline(page) {
  const slider = page.getByRole("slider", { name: "Playback position", exact: true });
  if ((await slider.count()) === 1) return slider;
  await control(page, "panels.timeline.extended").getByRole("switch").click({ force: true });
  await slider.waitFor();
  return slider;
}

function control(page, target) {
  return page.locator(`[data-toolcraft-control-target="${target}"]`);
}

async function timeZero(page) {
  const slider = await ensureTimeline(page);
  await slider.focus();
  await slider.press("Home");
  await page.waitForFunction(
    (sel) => document.querySelector(sel)?.dataset.dispersionProgress === "0.000000",
    CANVAS,
  );
}

// Wait until the product has drawn the current state: the renderer rewrites
// its data attributes on every frame; two equal backing hashes 400 ms apart.
async function settle(page, ms = 400) {
  let previous = null;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await page.waitForTimeout(ms);
    const current = await page.evaluate((sel) => {
      const c = document.querySelector(sel);
      if (!c) return "no-canvas";
      const probe = document.createElement("canvas");
      probe.width = 160; probe.height = 90;
      const ctx = probe.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(c, 0, 0, probe.width, probe.height);
      const data = ctx.getImageData(0, 0, probe.width, probe.height).data;
      let hash = 2166136261;
      for (const byte of data) hash = Math.imul(hash ^ byte, 16777619) >>> 0;
      return `${c.width}x${c.height}:${hash}`;
    }, CANVAS);
    if (current === previous) return current;
    previous = current;
  }
  throw new Error("canvas did not settle");
}

async function canvasPng(page, file) {
  const dataUrl = await page.evaluate((sel) => document.querySelector(sel).toDataURL("image/png"), CANVAS);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

async function canvasInfo(page) {
  return page.evaluate((sel) => {
    const c = document.querySelector(sel);
    const r = c.getBoundingClientRect();
    return {
      backing: { width: c.width, height: c.height },
      css: { width: c.style.width, height: c.style.height },
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
      data: { ...c.dataset },
    };
  }, CANVAS);
}

module.exports = { TARGETS, CANVAS, launch, open, pause, ensureTimeline, control, timeZero, settle, canvasPng, canvasInfo };
```

### `panel.cjs`

```
// DOM inventory of the controls panel, as rendered.
async function panelInventory(page) {
  return page.evaluate(() => {
    const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : null);
    const shell = document.querySelector("[data-toolcraft-controls-panel-shell]") ?? document.body;
    const anchors = [...shell.querySelectorAll("[data-toolcraft-controls-section-anchor]")];
    const sections = anchors.map((anchor) => {
      const header = anchor.querySelector('[data-slot="control-section-header"]');
      const title = text(anchor.querySelector('[data-slot="panel-title"]'));
      const controls = [...anchor.querySelectorAll("[data-toolcraft-control-target]")]
        .filter((el) => el.closest("[data-toolcraft-controls-section-anchor]") === anchor)
        .map((el) => {
          const ranges = [...el.querySelectorAll('input[type="range"]')];
          const valueButton = [...el.querySelectorAll("button")].find((b) => /^Edit .* value$/.test(b.getAttribute("aria-label") ?? ""));
          const sw = el.querySelector('[role="switch"]');
          const combo = el.querySelector('[role="combobox"]');
          const inputs = [...el.querySelectorAll("input")].filter((i) => i.type !== "hidden" && i.type !== "range" && i.type !== "checkbox").map((i) => ({ type: i.type, value: i.value, ariaLabel: i.getAttribute("aria-label") }));
          const toggles = [...el.querySelectorAll('[data-slot="toggle-group-item"]')].map((b) => ({ text: text(b), pressed: b.getAttribute("aria-pressed") ?? b.getAttribute("aria-checked") ?? b.getAttribute("data-state") }));
          const buttons = [...el.querySelectorAll("button")].filter((b) => !b.closest('[data-slot="toggle-group"]') && b.getAttribute("role") !== "switch" && b.getAttribute("role") !== "combobox").map((b) => ({ text: text(b), ariaLabel: b.getAttribute("aria-label"), disabled: b.disabled }));
          const rect = el.getBoundingClientRect();
          return {
            id: el.getAttribute("data-toolcraft-control-id"),
            target: el.getAttribute("data-toolcraft-control-target"),
            label: text(el.querySelector('[data-slot="template-field-label-text"]')) ?? text(el.querySelector('[data-slot="field-label"]')),
            labels: [...el.querySelectorAll('[data-slot="template-field-label-text"]')].map(text),
            hasHelp: Boolean(el.querySelector('[data-slot="tooltip-trigger"]')),
            slider: ranges.length ? { value: ranges.map((r) => r.value), min: ranges[0].min, max: ranges[0].max, step: ranges[0].step, shown: valueButton ? text(valueButton) : null, disabled: ranges[0].disabled } : null,
            switch: sw ? { checked: sw.getAttribute("aria-checked"), disabled: sw.disabled || sw.getAttribute("aria-disabled") } : null,
            select: combo ? { value: text(combo) } : null,
            inputs, toggles, buttons,
            valueText: text(el),
            width: Math.round(rect.width), x: Math.round(rect.x),
          };
        });
      return {
        anchor: anchor.getAttribute("data-toolcraft-controls-section-anchor"),
        title,
        hasHeader: Boolean(header),
        headerButtons: header ? [...header.querySelectorAll("button")].map((b) => b.getAttribute("aria-label") ?? text(b)) : [],
        controls,
      };
    });
    const allButtons = [...document.querySelectorAll("button")].map((b) => ({ text: text(b), ariaLabel: b.getAttribute("aria-label"), inPanel: Boolean(b.closest("[data-toolcraft-controls-panel-shell]")) })).filter((b) => !b.inPanel || /Reset|Collapse|Expand|Export|Import|Save/i.test(`${b.text} ${b.ariaLabel}`));
    const sticky = document.querySelector('[data-slot="toolcraft-panel-sticky-actions"]');
    return {
      panelTitle: text(document.querySelector('[data-slot="properties-panel-header"]')),
      sections,
      stickyActions: sticky ? [...sticky.querySelectorAll("button")].map((b) => ({ text: text(b), ariaLabel: b.getAttribute("aria-label") })) : [],
      buttons: allButtons,
      documentTitle: document.title,
    };
  });
}
module.exports = { panelInventory };
```

### `compare-side.cjs`

```
// Drives ONE side (original | rebuilt) through the same comparison script and
// writes canvas backing pixels (toDataURL), page screenshots, decoded exports,
// settings files and a JSON log.
//   node compare-side.cjs <original|rebuilt> <outDir> [zoomOutClicks=5] [steps=all]
const fs = require("node:fs");
const path = require("node:path");
const lib = require("./lib.cjs");
const { panelInventory } = require("./panel.cjs");

const side = process.argv[2];
const outDir = path.resolve(process.argv[3]);
const zoomOutClicks = Number(process.argv[4] ?? 5);
const only = process.argv[5] ? new Set(process.argv[5].split(",")) : null;
fs.mkdirSync(outDir, { recursive: true });

const log = { side, startedAt: new Date().toISOString(), zoomOutClicks, steps: {}, errors: [] };
const save = () => fs.writeFileSync(path.join(outDir, "log.json"), JSON.stringify(log, null, 1));
const t0 = Date.now();
const say = (...args) => console.log(`[${side} +${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...args);

async function step(name, fn) {
  if (only && !only.has(name)) return;
  const started = Date.now();
  try {
    const result = await fn();
    log.steps[name] = { ok: true, ms: Date.now() - started, ...(result ?? {}) };
    say("ok", name, `${Date.now() - started}ms`);
  } catch (error) {
    log.steps[name] = { ok: false, ms: Date.now() - started, error: String(error?.stack ?? error).slice(0, 2500) };
    log.errors.push(name);
    say("FAILED", name, String(error).slice(0, 400));
  }
  save();
}

const control = (page, target) => lib.control(page, target);
// viewport area free of panels and toolbars at 1440x900
const SCREEN_CLIP = { x: 0, y: 60, width: 1100, height: 760 };

async function setSelect(page, target, label) {
  const combo = control(page, target).getByRole("combobox");
  await combo.scrollIntoViewIfNeeded();
  if ((await combo.getAttribute("aria-expanded")) !== "true") await combo.click({ force: true });
  const option = page.locator('[data-slot="select-item"]').filter({ hasText: label }).last();
  await option.waitFor();
  await option.click({ force: true });
  await page.waitForFunction(
    ([t, l]) => document.querySelector(`[data-toolcraft-control-target="${t}"] [role="combobox"]`)?.textContent?.includes(l),
    [target, label],
  );
}

async function setSwitch(page, target, on) {
  const sw = control(page, target).getByRole("switch");
  await sw.scrollIntoViewIfNeeded();
  if ((await sw.getAttribute("aria-checked")) !== String(on)) await sw.click({ force: true });
  await page.waitForFunction(
    ([t, v]) => document.querySelector(`[data-toolcraft-control-target="${t}"] [role="switch"]`)?.getAttribute("aria-checked") === v,
    [target, String(on)],
  );
}

async function clickSegment(page, target, name) {
  const item = control(page, target).locator('[data-slot="toggle-group-item"]').filter({ hasText: name });
  await item.scrollIntoViewIfNeeded();
  await item.click({ force: true });
}

async function typeText(page, target, value) {
  const input = control(page, target).locator("input").first();
  await input.scrollIntoViewIfNeeded();
  await input.fill(String(value));
  await input.press("Enter");
}

async function readCanvasSetup(page) {
  return page.evaluate(() => {
    const read = (target) => {
      const el = document.querySelector(`[data-toolcraft-control-target="${target}"]`);
      if (!el) return null;
      const input = el.querySelector("input");
      const combo = el.querySelector('[role="combobox"]');
      const sw = el.querySelector('[role="switch"]');
      return input ? input.value : combo ? combo.textContent.trim() : sw ? sw.getAttribute("aria-checked") : el.textContent.trim();
    };
    const world = document.querySelector("[data-toolcraft-canvas-world]");
    const surface = document.querySelector("[data-toolcraft-canvas-mode]");
    return {
      aspectRatio: read("canvas.aspectRatio"),
      width: read("canvas.size.width"),
      height: read("canvas.size.height"),
      infinity: read("canvas.infinity"),
      background: read("export.includeBackground"),
      backgroundColorPresent: Boolean(document.querySelector('[data-toolcraft-control-target="appearance.background"]')),
      workspace: read("canvas.workspaceBackground"),
      mode: surface?.getAttribute("data-toolcraft-canvas-mode") ?? null,
      zoom: world?.getAttribute("data-toolcraft-canvas-zoom") ?? null,
      offset: world ? [world.getAttribute("data-toolcraft-canvas-offset-x"), world.getAttribute("data-toolcraft-canvas-offset-y")] : null,
      ratioInputs: [...document.querySelectorAll('[data-toolcraft-control-target="canvas.aspectRatio"] input')].map((i) => i.value),
    };
  });
}

async function domGeometry(page) {
  return page.evaluate((sel) => {
    const rect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 };
    };
    const canvas = document.querySelector(sel);
    const viewport = document.querySelector('[data-slot="toolcraft-runtime-canvas"]');
    const finiteBackground = document.querySelector("[data-toolcraft-finite-background-layer]");
    const surface = document.querySelector('[data-dispersion-surface="true"]');
    return {
      canvas: canvas ? { rect: rect(canvas), backing: [canvas.width, canvas.height], parent: canvas.parentElement?.getAttribute("data-dispersion-infinite-viewport") !== null ? "infinite-viewport" : "scene-surface" } : null,
      viewport: rect(viewport),
      viewportBackground: viewport ? getComputedStyle(viewport).backgroundColor : null,
      infiniteBackgroundColorAttr: viewport?.getAttribute("data-toolcraft-infinite-background-color") ?? null,
      finiteBackgroundLayer: finiteBackground ? { rect: rect(finiteBackground), color: getComputedStyle(finiteBackground).backgroundColor } : null,
      productSurface: surface ? { rect: rect(surface), backgroundColor: getComputedStyle(surface).backgroundColor, borderRadius: getComputedStyle(surface).borderRadius, clipPath: getComputedStyle(surface).clipPath } : null,
      productScene: rect(document.querySelector("[data-toolcraft-product-scene]")),
      editableCanvas: rect(document.querySelector("[data-toolcraft-editable-canvas]")),
      infiniteViewportMount: rect(document.querySelector("[data-dispersion-infinite-viewport]")),
      dotPattern: Boolean(document.querySelector('[data-slot="canvas-dot-pattern"]')),
      canvasMode: document.querySelector("[data-toolcraft-canvas-mode]")?.getAttribute("data-toolcraft-canvas-mode") ?? null,
    };
  }, lib.CANVAS);
}

async function capture(page, name, extra = {}) {
  await lib.settle(page, 350);
  const file = await lib.canvasPng(page, path.join(outDir, `${name}.canvas.png`));
  await page.screenshot({ path: path.join(outDir, `${name}.page.png`) });
  // what the user actually sees (runtime background + product canvas), UI-free clip
  await page.screenshot({ path: path.join(outDir, `${name}.screen.png`), clip: SCREEN_CLIP });
  return { canvasFile: path.basename(file), info: await lib.canvasInfo(page), geometry: await domGeometry(page), ...extra };
}

async function takeDownloads(page) {
  // wait until every captured blob has been read
  await page.waitForFunction(() => window.__downloads.every((d) => d.dataUrl !== null));
  return page.evaluate(() => window.__downloads.splice(0, window.__downloads.length));
}

async function exportImage(page, name) {
  await page.evaluate(() => window.__downloads.splice(0, window.__downloads.length));
  const sticky = page.locator('[data-slot="toolcraft-panel-sticky-actions"]');
  const button = sticky.getByRole("button").first();
  const label = (await button.textContent()).trim();
  await button.click({ force: true });
  await page.waitForFunction(() => window.__downloads.length > 0 && window.__downloads.every((d) => d.dataUrl !== null), null, { timeout: 600000 });
  const [download] = await takeDownloads(page);
  const bytes = Buffer.from(download.dataUrl.split(",")[1], "base64");
  const extension = download.type === "image/jpeg" ? "jpg" : "png";
  const file = path.join(outDir, `${name}.export.${extension}`);
  fs.writeFileSync(file, bytes);
  const decoded = await page.evaluate(async (dataUrl) => {
    const blob = await (await fetch(dataUrl)).blob();
    const bitmap = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0);
    const probe = (x, y) => [...context.getImageData(Math.round(x), Math.round(y), 1, 1).data];
    const w = bitmap.width, h = bitmap.height;
    return {
      width: w, height: h,
      corners: { topLeft: probe(2, 2), topRight: probe(w - 3, 2), bottomLeft: probe(2, h - 3), bottomRight: probe(w - 3, h - 3) },
      center: probe(w / 2, h / 2),
    };
  }, download.dataUrl);
  return { buttonLabel: label, fileName: download.name, mediaType: download.type, byteLength: download.size, file: path.basename(file), decoded };
}

async function exportSettings(page, name) {
  await page.evaluate(() => window.__downloads.splice(0, window.__downloads.length));
  await page.getByRole("button", { name: "Export Settings" }).click({ force: true });
  await page.waitForFunction(() => window.__downloads.length > 0 && window.__downloads.every((d) => d.dataUrl !== null));
  const [download] = await takeDownloads(page);
  const text = Buffer.from(download.dataUrl.split(",")[1], "base64").toString("utf8");
  const file = path.join(outDir, `${name}.settings.json`);
  fs.writeFileSync(file, text);
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* keep null */ }
  return { fileName: download.name, mediaType: download.type, file: path.basename(file), parsed };
}

async function importSettings(page, fileText, fileName) {
  await page.evaluate(() => { window.__alerts.length = 0; window.__lastFileInput = null; });
  await page.getByRole("button", { name: "Import Settings" }).click({ force: true });
  await page.waitForFunction(() => window.__lastFileInput !== null);
  await page.evaluate(([text, name]) => {
    const input = window.__lastFileInput;
    const transfer = new DataTransfer();
    transfer.items.add(new File([text], name, { type: "application/json" }));
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, [fileText, fileName]);
  await page.waitForTimeout(1500);
  return { alerts: await page.evaluate(() => [...window.__alerts]), fileInput: await page.evaluate(() => window.__fileInputClicks.at(-1)) };
}

async function resetControls(page) {
  const header = page.locator('[data-slot="properties-panel-header"]');
  await header.getByRole("button", { name: /reset/i }).first().click({ force: true });
}

async function main() {
  const browser = await lib.launch();
  const session = await lib.open(browser, side);
  const { page } = session;
  const downloadNames = [];
  page.on("download", (d) => downloadNames.push(d.suggestedFilename()));
  log.storageKeysAtLoad = await page.evaluate(() => Object.keys(localStorage));

  await step("pause", async () => {
    await lib.pause(page);
    await lib.timeZero(page);
  });

  await step("defaults-fullres", async () => capture(page, "01-defaults-fullres", { setup: await readCanvasSetup(page) }));

  await step("panel-dom", async () => {
    const inventory = await panelInventory(page);
    fs.writeFileSync(path.join(outDir, "panel-dom.json"), JSON.stringify(inventory, null, 1));
    return { sections: inventory.sections.length, stickyActions: inventory.stickyActions, panelTitle: inventory.panelTitle, documentTitle: inventory.documentTitle };
  });

  await step("zoom-out", async () => {
    const zoomOut = page.getByRole("button", { name: "Zoom out" });
    for (let i = 0; i < zoomOutClicks; i += 1) await zoomOut.click({ force: true });
    await lib.settle(page, 350);
    return { setup: await readCanvasSetup(page) };
  });

  await step("defaults", async () => capture(page, "02-defaults"));

  await step("state-halo-aurora", async () => {
    await setSelect(page, "dispersion.mode", "Halo");
    await setSelect(page, "dispersion.spectrum", "Aurora");
    return capture(page, "03-state-halo-aurora");
  });

  await step("state-custom-spectrum-panel", async () => {
    await setSelect(page, "dispersion.spectrum", "Custom");
    await lib.settle(page, 350);
    const section = page.locator('[data-toolcraft-control-target="dispersion.customColorA"]');
    await section.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(outDir, "03b-custom-spectrum.page.png") });
    const inventory = await panelInventory(page);
    fs.writeFileSync(path.join(outDir, "panel-dom-custom-spectrum.json"), JSON.stringify(inventory, null, 1));
    return capture(page, "03b-state-custom-spectrum");
  });

  await step("reset-1", async () => { await resetControls(page); await lib.settle(page, 350); return { setup: await readCanvasSetup(page) }; });

  await step("state-grain", async () => {
    await setSelect(page, "effect.mode", "Grain Gradient");
    return capture(page, "04-state-grain");
  });

  await step("state-lens", async () => {
    await setSelect(page, "effect.mode", "Sparkle");
    await setSwitch(page, "lens.enabled", true);
    return capture(page, "05-state-lens");
  });

  await step("reset-2", async () => { await resetControls(page); await lib.settle(page, 350); });

  await step("state-circle", async () => {
    await clickSegment(page, "frame.shape", "Circle");
    return capture(page, "06-state-circle");
  });

  await step("state-circle-export-png", async () => exportImage(page, "06-state-circle"));

  await step("reset-3", async () => { await resetControls(page); await lib.settle(page, 350); });

  await step("mask-add", async () => {
    const section = control(page, "masks.items");
    await section.scrollIntoViewIfNeeded();
    const before = await exportSettings(page, "07a-before-mask");
    const add = section.getByRole("button", { name: /add mask/i });
    await add.click({ force: true });
    await lib.settle(page, 350);
    const afterAdd = await exportSettings(page, "07b-mask-added");
    const inventory = await panelInventory(page);
    fs.writeFileSync(path.join(outDir, "panel-dom-mask-added.json"), JSON.stringify(inventory, null, 1));
    const shot = await capture(page, "07b-mask-added");
    await section.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(outDir, "07b-mask-added-panel.page.png") });
    return {
      valuesBefore: before.parsed?.values?.["masks.items"] ?? before.parsed?.state?.values?.["masks.items"],
      valuesAfterAdd: afterAdd.parsed?.values?.["masks.items"] ?? afterAdd.parsed?.state?.values?.["masks.items"],
      ...shot,
    };
  });

  await step("mask-remove", async () => {
    const section = control(page, "masks.items");
    const remove = section.getByRole("button", { name: /remove mask/i });
    await remove.click({ force: true });
    await lib.settle(page, 350);
    const afterRemove = await exportSettings(page, "07c-mask-removed");
    return {
      valuesAfterRemove: afterRemove.parsed?.values?.["masks.items"] ?? afterRemove.parsed?.state?.values?.["masks.items"],
      ...(await capture(page, "07c-mask-removed")),
    };
  });

  await step("background-off", async () => {
    await setSwitch(page, "export.includeBackground", false);
    return capture(page, "08-background-off", { setup: await readCanvasSetup(page) });
  });

  await step("background-off-export-png", async () => exportImage(page, "08-background-off"));

  await step("background-on", async () => {
    await setSwitch(page, "export.includeBackground", true);
    return capture(page, "09-background-on-again");
  });

  await step("export-png", async () => exportImage(page, "10-default"));

  await step("export-jpg", async () => {
    await setSelect(page, "export.image.format", "JPG");
    const result = await exportImage(page, "11-default");
    await setSelect(page, "export.image.format", "PNG");
    return result;
  });

  await step("settings-export", async () => exportSettings(page, "12-defaults"));

  await step("typed-width", async () => {
    const before = await readCanvasSetup(page);
    await typeText(page, "canvas.size.width", 1280);
    await lib.settle(page, 350);
    const after = await readCanvasSetup(page);
    const shot = await capture(page, "13-typed-width-1280");
    return { before, after, ...shot };
  });

  await step("reset-4", async () => { await resetControls(page); await lib.settle(page, 350); return { setup: await readCanvasSetup(page) }; });

  await step("infinity-on", async () => {
    await setSwitch(page, "canvas.infinity", true);
    return capture(page, "14-infinity-on", { setup: await readCanvasSetup(page) });
  });

  await step("infinity-background-off", async () => {
    await setSwitch(page, "export.includeBackground", false);
    return capture(page, "15-infinity-background-off", { setup: await readCanvasSetup(page) });
  });

  await step("infinity-export-png", async () => {
    // make sure Background is on again when the toolkit still allows Infinity
    await setSwitch(page, "export.includeBackground", true);
    const setup = await readCanvasSetup(page);
    if (setup.infinity !== "true") await setSwitch(page, "canvas.infinity", true);
    const result = await exportImage(page, "16-infinity");
    return { setup: await readCanvasSetup(page), ...result };
  });

  await step("infinity-off", async () => {
    await setSwitch(page, "canvas.infinity", false);
    return capture(page, "17-finite-restored", { setup: await readCanvasSetup(page) });
  });

  log.downloadNames = downloadNames;
  log.consoleLogs = session.logs.slice(0, 60);
  log.alerts = await page.evaluate(() => [...window.__alerts]);
  log.finishedAt = new Date().toISOString();
  save();
  await session.context.close();
  await browser.close();
}

module.exports = { importSettings, exportSettings, setSwitch, setSelect, readCanvasSetup, resetControls };

if (require.main === module) {
  main().catch((error) => {
    log.fatal = String(error?.stack ?? error);
    save();
    console.error(error);
    process.exit(1);
  });
}
```

### `diff-tool.cjs`

```
// Pixel comparison of the captures of both sides.
//   node diff-tool.cjs <originalDir> <rebuiltDir> <outDir> [backgroundHex=#E6E6E6]
// For every <name>.canvas.png / <name>.export.(png|jpg) present on both sides it
// writes <name>.<kind>.side-by-side.jpg (original | rebuilt | amplified diff)
// and collects statistics into pixel-diff.json. Decoding and compositing run in
// a headless page (ImageData is straight alpha; compositing is done in floats).
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const [originalDir, rebuiltDir, outDir] = process.argv.slice(2, 5).map((p) => path.resolve(p));
const backgroundHex = process.argv[5] ?? "#E6E6E6";
fs.mkdirSync(outDir, { recursive: true });

const mime = (file) => (file.endsWith(".jpg") ? "image/jpeg" : "image/png");
const dataUrl = (file) => `data:${mime(file)};base64,${fs.readFileSync(file).toString("base64")}`;

async function compare(page, a, b, options) {
  return page.evaluate(async ([urlA, urlB, opts]) => {
    const load = async (url) => {
      const blob = await (await fetch(url)).blob();
      const bitmap = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(bitmap, 0, 0);
      return { width: bitmap.width, height: bitmap.height, data: context.getImageData(0, 0, bitmap.width, bitmap.height).data, canvas };
    };
    const A = await load(urlA), B = await load(urlB);
    const result = { original: { width: A.width, height: A.height }, rebuilt: { width: B.width, height: B.height } };
    if (A.width !== B.width || A.height !== B.height) {
      result.sizeMismatch = true;
    }
    const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
    const bg = opts.background;
    const modes = {};
    const run = (label, composite) => {
      let maxDiff = 0, sum = 0, differing = 0, over1 = 0, over2 = 0, over4 = 0, over16 = 0, alphaMax = 0, alphaDiffering = 0;
      const histogram = new Array(9).fill(0); // 0,1,2,3-4,5-8,9-16,17-32,33-64,65+
      const diffImage = new ImageData(w, h);
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const ia = (y * A.width + x) * 4, ib = (y * B.width + x) * 4, id = (y * w + x) * 4;
          let pixelMax = 0;
          for (let c = 0; c < 3; c += 1) {
            let va = A.data[ia + c], vb = B.data[ib + c];
            if (composite) {
              const aa = A.data[ia + 3] / 255, ab = B.data[ib + 3] / 255;
              va = Math.round(va * aa + bg[c] * (1 - aa));
              vb = Math.round(vb * ab + bg[c] * (1 - ab));
            }
            const d = Math.abs(va - vb);
            if (d > pixelMax) pixelMax = d;
            sum += d;
            diffImage.data[id + c] = Math.min(255, d * opts.amplify);
          }
          diffImage.data[id + 3] = 255;
          const da = Math.abs(A.data[ia + 3] - B.data[ib + 3]);
          if (da > alphaMax) alphaMax = da;
          if (da > 0) alphaDiffering += 1;
          if (!composite && da > pixelMax) pixelMax = da;
          if (pixelMax > maxDiff) maxDiff = pixelMax;
          if (pixelMax > 0) differing += 1;
          if (pixelMax > 1) over1 += 1;
          if (pixelMax > 2) over2 += 1;
          if (pixelMax > 4) over4 += 1;
          if (pixelMax > 16) over16 += 1;
          const bucket = pixelMax === 0 ? 0 : pixelMax === 1 ? 1 : pixelMax === 2 ? 2 : pixelMax <= 4 ? 3 : pixelMax <= 8 ? 4 : pixelMax <= 16 ? 5 : pixelMax <= 32 ? 6 : pixelMax <= 64 ? 7 : 8;
          histogram[bucket] += 1;
        }
      }
      const pixels = w * h;
      modes[label] = {
        pixels, maxChannelDiff: maxDiff, meanChannelDiff: Number((sum / (pixels * 3)).toFixed(5)),
        differingPixels: differing, differingShare: Number((differing / pixels).toFixed(6)),
        pixelsOver1: over1, pixelsOver2: over2, pixelsOver4: over4, pixelsOver16: over16,
        alphaMaxDiff: alphaMax, alphaDifferingPixels: alphaDiffering,
        histogramBuckets: { "0": histogram[0], "1": histogram[1], "2": histogram[2], "3-4": histogram[3], "5-8": histogram[4], "9-16": histogram[5], "17-32": histogram[6], "33-64": histogram[7], "65+": histogram[8] },
      };
      return diffImage;
    };
    run("rawRgba", false);
    const diffImage = run("compositedOnBackground", true);
    // alpha statistics per side
    const alphaStats = (img) => {
      let transparent = 0, opaque = 0;
      for (let i = 3; i < img.data.length; i += 4) { if (img.data[i] === 0) transparent += 1; else if (img.data[i] === 255) opaque += 1; }
      const n = img.data.length / 4;
      return { transparentShare: Number((transparent / n).toFixed(6)), opaqueShare: Number((opaque / n).toFixed(6)) };
    };
    result.alpha = { original: alphaStats(A), rebuilt: alphaStats(B) };
    result.modes = modes;
    // side by side: original | rebuilt (both composited on the background colour over a checker when transparent) | diff
    const tile = opts.tileWidth;
    const scale = tile / w;
    const th = Math.round(h * scale);
    const sheet = document.createElement("canvas");
    sheet.width = tile * 4 + 24; sheet.height = th + 26;
    const ctx = sheet.getContext("2d");
    ctx.fillStyle = "#1c1c1c"; ctx.fillRect(0, 0, sheet.width, sheet.height);
    const drawTile = (source, index, label) => {
      const x = index * (tile + 8);
      // checkerboard so that transparency stays visible
      for (let cy = 0; cy < th; cy += 12) for (let cx = 0; cx < tile; cx += 12) {
        ctx.fillStyle = ((cx / 12 + cy / 12) % 2 === 0) ? "#9a9a9a" : "#6e6e6e";
        ctx.fillRect(x + cx, 26 + cy, Math.min(12, tile - cx), Math.min(12, th - cy));
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(source, 0, 0, w, h, x, 26, tile, th);
      ctx.fillStyle = "#ffffff"; ctx.font = "13px sans-serif"; ctx.fillText(label, x + 4, 17);
    };
    drawTile(A.canvas, 0, `original ${A.width}x${A.height} (as read)`);
    drawTile(B.canvas, 1, `rebuilt ${B.width}x${B.height} (as read)`);
    const onBackground = document.createElement("canvas");
    onBackground.width = w; onBackground.height = h;
    const bgContext = onBackground.getContext("2d");
    bgContext.fillStyle = opts.backgroundHex; bgContext.fillRect(0, 0, w, h);
    bgContext.drawImage(B.canvas, 0, 0);
    drawTile(onBackground, 2, `rebuilt over ${opts.backgroundHex}`);
    const diffCanvas = document.createElement("canvas");
    diffCanvas.width = w; diffCanvas.height = h;
    diffCanvas.getContext("2d").putImageData(diffImage, 0, 0);
    drawTile(diffCanvas, 3, `|diff| x${opts.amplify}, both over ${opts.backgroundHex} (max ${modes.compositedOnBackground.maxChannelDiff})`);
    result.sheet = sheet.toDataURL("image/jpeg", 0.86);
    return result;
  }, [a, b, options]);
}

(async () => {
  const background = [1, 3, 5].map((i) => Number.parseInt(backgroundHex.slice(i, i + 2), 16));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("about:blank");
  const names = fs.readdirSync(originalDir).filter((f) => /\.(canvas\.png|screen\.png|export\.(png|jpg))$/.test(f) && fs.existsSync(path.join(rebuiltDir, f))).sort();
  const report = { backgroundHex, comparisons: {} };
  for (const name of names) {
    const result = await compare(page, dataUrl(path.join(originalDir, name)), dataUrl(path.join(rebuiltDir, name)), { background, backgroundHex, amplify: 32, tileWidth: 480 });
    const sheet = result.sheet; delete result.sheet;
    const sheetName = name.replace(/\.(png|jpg)$/, "") + ".side-by-side.jpg";
    fs.writeFileSync(path.join(outDir, sheetName), Buffer.from(sheet.split(",")[1], "base64"));
    report.comparisons[name] = { ...result, sheet: sheetName };
    const m = result.modes;
    console.log(name, `raw max ${m.rawRgba.maxChannelDiff} (${m.rawRgba.differingPixels} px differ)`, `| on background max ${m.compositedOnBackground.maxChannelDiff} mean ${m.compositedOnBackground.meanChannelDiff} (>1: ${m.compositedOnBackground.pixelsOver1}, >2: ${m.compositedOnBackground.pixelsOver2}, >4: ${m.compositedOnBackground.pixelsOver4})`, result.sizeMismatch ? "SIZE MISMATCH" : "");
  }
  // page screenshots: plain side by side (panel differs by design, no statistics)
  const pages = fs.readdirSync(originalDir).filter((f) => f.endsWith(".page.png") && fs.existsSync(path.join(rebuiltDir, f))).sort();
  for (const name of pages) {
    const sheet = await page.evaluate(async ([urlA, urlB]) => {
      const load = async (url) => createImageBitmap(await (await fetch(url)).blob());
      const A = await load(urlA), B = await load(urlB);
      const tile = 900, scaleA = tile / A.width, scaleB = tile / B.width;
      const h = Math.max(Math.round(A.height * scaleA), Math.round(B.height * scaleB));
      const sheet = document.createElement("canvas");
      sheet.width = tile * 2 + 8; sheet.height = h + 26;
      const ctx = sheet.getContext("2d");
      ctx.fillStyle = "#1c1c1c"; ctx.fillRect(0, 0, sheet.width, sheet.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(A, 0, 26, tile, Math.round(A.height * scaleA));
      ctx.drawImage(B, tile + 8, 26, tile, Math.round(B.height * scaleB));
      ctx.fillStyle = "#ffffff"; ctx.font = "13px sans-serif";
      ctx.fillText("original (old toolkit copy)", 4, 17); ctx.fillText("rebuilt (latest toolkit)", tile + 12, 17);
      return sheet.toDataURL("image/jpeg", 0.84);
    }, [dataUrl(path.join(originalDir, name)), dataUrl(path.join(rebuiltDir, name))]);
    fs.writeFileSync(path.join(outDir, name.replace(/\.png$/, "") + ".side-by-side.jpg"), Buffer.from(sheet.split(",")[1], "base64"));
  }
  fs.writeFileSync(path.join(outDir, "pixel-diff.json"), JSON.stringify(report, null, 1));
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
```

### `schema-diff.py`

```
#!/usr/bin/env python3
"""Compare the resolved control schema of the original and the rebuilt app,
section by section, control by control."""
import json, sys

orig = json.load(open(sys.argv[1]))
reb = json.load(open(sys.argv[2]))
out_json, out_md = sys.argv[3], sys.argv[4]

FIELDS = ["type", "label", "defaultValue", "min", "max", "step", "unit", "options", "condition",
          "coordinateMode", "variant", "xLabel", "yLabel", "itemLabel", "addLabel", "removeLabel",
          "hardMaxItems", "recommendedMaxItems", "sliderValueKind", "description", "actions", "itemControls"]

def condition(control):
    app = control.get("applicability")
    if app is not None:
        if app.get("mode") == "always":
            cond = "always"
        else:
            cond = " AND ".join(
                f"{p['target']} " + " ".join(f"{k}={json.dumps(v)}" for k, v in p.items() if k != "target")
                for p in app.get("all", []))
        return cond
    if control.get("visibleWhen") is not None:
        return "visibleWhen " + json.dumps(control["visibleWhen"], sort_keys=True)
    return None

def norm_options(options):
    if options is None:
        return None
    return [f"{o.get('label')}={o.get('value')}" if isinstance(o, dict) else str(o) for o in options]

def norm_actions(actions):
    if actions is None:
        return None
    return [a if isinstance(a, str) else {k: a.get(k) for k in ("label", "value", "role", "icon") if k in a} for a in actions]

def describe(control):
    d = {}
    for key in FIELDS:
        if key == "condition":
            d[key] = condition(control)
        elif key == "options":
            d[key] = norm_options(control.get("options"))
        elif key == "actions":
            d[key] = norm_actions(control.get("actions"))
        elif key == "itemControls":
            items = control.get("itemControls")
            d[key] = None if items is None else {
                name: {k: item.get(k) for k in ("type", "label", "defaultValue", "min", "max", "step", "unit", "coordinateMode", "xLabel", "yLabel", "description") if item.get(k) is not None}
                for name, item in items.items()}
        else:
            d[key] = control.get(key)
    extra = control.get("applicability", {}).get("origin") if isinstance(control.get("applicability"), dict) else None
    if extra:
        d["conditionOrigin"] = extra
    return d

def index(schema):
    controls, sections = {}, []
    for section in schema["panels"]["controls"]["sections"]:
        targets = []
        for cid, control in section["controls"].items():
            controls[control["target"]] = {"sectionId": section.get("id"), "sectionTitle": section.get("title"), "controlId": cid, **describe(control)}
            targets.append(control["target"])
        sections.append({"id": section.get("id"), "title": section.get("title"), "layout": section.get("layout"),
                         "actionGroup": section.get("actionGroup"), "description": section.get("description"),
                         "layoutGroups": section.get("layoutGroups"), "targets": targets})
    return controls, sections

oc, osec = index(orig)
rc, rsec = index(reb)
rows, differences = [], []
order = list(oc.keys()) + [t for t in rc if t not in oc]
for target in order:
    o, r = oc.get(target), rc.get(target)
    row = {"target": target, "original": o, "rebuilt": r, "differences": []}
    if o is None:
        row["differences"].append("only in rebuilt")
    elif r is None:
        row["differences"].append("only in original")
    else:
        for key in ["sectionId", "sectionTitle", "controlId"] + FIELDS:
            if o.get(key) != r.get(key):
                row["differences"].append({"field": key, "original": o.get(key), "rebuilt": r.get(key)})
    rows.append(row)
    if row["differences"]:
        differences.append(row)

top = {}
for key in ["identity", "persistence", "settingsTransfer", "toolbar", "canvas"]:
    if orig.get(key) != reb.get(key):
        top[key] = {"original": orig.get(key), "rebuilt": reb.get(key)}
if orig["panels"].get("timeline") != reb["panels"].get("timeline"):
    top["panels.timeline"] = {"original": orig["panels"].get("timeline"), "rebuilt": reb["panels"].get("timeline")}
top["panels.controls.title"] = {"original": orig["panels"]["controls"].get("title"), "rebuilt": reb["panels"]["controls"].get("title")}
top["export"] = {"original": orig.get("export"), "rebuilt": reb.get("export")}
top["modulePlan.modules"] = {"original": None, "rebuilt": [m.get("id") for m in reb.get("modulePlan", {}).get("modules", [])]}

json.dump({"controls": rows, "sections": {"original": osec, "rebuilt": rsec}, "topLevel": top,
           "summary": {"controlsOriginal": len(oc), "controlsRebuilt": len(rc), "controlsWithDifferences": len(differences)}},
          open(out_json, "w"), indent=1)

def cell(value):
    if value is None:
        return "—"
    if isinstance(value, (dict, list)):
        value = json.dumps(value, ensure_ascii=False)
    return str(value).replace("|", "\\|").replace("\n", " ")

lines = ["# Panel schema: original vs rebuilt (resolved `appSchema.panels.controls.sections`)", "",
         f"Controls: original {len(oc)}, rebuilt {len(rc)}; with at least one differing field: {len(differences)}.", ""]
lines += ["## Sections in order", "", "| # | original id | original title | rebuilt id | rebuilt title |", "|---|---|---|---|---|"]
for i in range(max(len(osec), len(rsec))):
    a = osec[i] if i < len(osec) else {}
    b = rsec[i] if i < len(rsec) else {}
    lines.append(f"| {i + 1} | {cell(a.get('id'))} | {cell(a.get('title'))} | {cell(b.get('id'))} | {cell(b.get('title'))} |")
lines += ["", "## Every control", "",
          "| section (rebuilt) | target | type | label | default | min | max | step | unit | options | condition | same? |",
          "|---|---|---|---|---|---|---|---|---|---|---|---|"]
for row in rows:
    c = row["rebuilt"] or row["original"]
    same = "same" if not row["differences"] else ("**" + "; ".join(d if isinstance(d, str) else d["field"] for d in row["differences"]) + "**")
    lines.append("| " + " | ".join([cell(c.get("sectionTitle")), f"`{row['target']}`", cell(c.get("type")), cell(c.get("label")), cell(c.get("defaultValue")),
                                     cell(c.get("min")), cell(c.get("max")), cell(c.get("step")), cell(c.get("unit")),
                                     cell(", ".join(c["options"]) if c.get("options") else None), cell(c.get("condition")), same]) + " |")
lines += ["", "## Differences", ""]
for row in differences:
    lines.append(f"### `{row['target']}`")
    for d in row["differences"]:
        if isinstance(d, str):
            side = row["rebuilt"] or row["original"]
            lines.append(f"- {d}: section “{side.get('sectionTitle')}”, type {side.get('type')}, label {cell(side.get('label'))}, default {cell(side.get('defaultValue'))}, options {cell(side.get('options'))}, condition {cell(side.get('condition'))}")
        else:
            lines.append(f"- `{d['field']}`: original {cell(d['original'])} → rebuilt {cell(d['rebuilt'])}")
    lines.append("")
lines += ["## Top-level schema differences", ""]
for key, value in top.items():
    lines.append(f"- `{key}`: original {cell(value['original'])} → rebuilt {cell(value['rebuilt'])}")
open(out_md, "w").write("\n".join(lines) + "\n")
print(f"controls original {len(oc)} rebuilt {len(rc)} differing {len(differences)}")
for row in differences:
    print("-", row["target"], [d if isinstance(d, str) else (d["field"], d["original"], d["rebuilt"]) for d in row["differences"]][:6])
```

### `extract-overlay.py`

```
#!/usr/bin/env python3
"""Extract overlay/ and removed.txt: every file of the rebuilt app that differs
from, or is absent in, starter/ (ignoring install/build/runtime artefacts)."""
import filecmp, os, shutil, sys

starter, app, out = sys.argv[1], sys.argv[2], sys.argv[3]
IGNORE_DIRS = {"node_modules", "dist", ".toolcraft", "test-results", "playwright-report", ".git"}
IGNORE_FILES = {"package-lock.json"}

def walk(root):
    files = set()
    for base, dirs, names in os.walk(root):
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
        for name in names:
            rel = os.path.relpath(os.path.join(base, name), root)
            if rel in IGNORE_FILES:
                continue
            files.add(rel)
    return files

s, a = walk(starter), walk(app)
overlay = sorted(f for f in a if f not in s or not filecmp.cmp(os.path.join(starter, f), os.path.join(app, f), shallow=False))
removed = sorted(s - a)
overlay_dir = os.path.join(out, "overlay")
if os.path.isdir(overlay_dir):
    shutil.rmtree(overlay_dir)
for rel in overlay:
    dst = os.path.join(overlay_dir, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(os.path.join(app, rel), dst)
with open(os.path.join(out, "removed.txt"), "w") as handle:
    handle.write("".join(f"{rel}\n" for rel in removed))
print(f"overlay files: {len(overlay)}; removed: {len(removed)}")
for rel in overlay:
    print(("A " if rel not in s else "M ") + rel)
for rel in removed:
    print("D " + rel)
```

### `zz-dump.test.ts`

```
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { appSchema } from "./app-schema";

it("dump resolved schema", () => {
  const schema = appSchema as unknown as Record<string, unknown>;
  const pick: Record<string, unknown> = {};
  for (const key of ["identity", "canvas", "panels", "persistence", "settingsTransfer", "toolbar", "export", "media", "assembly", "modulePlan"]) {
    if (key in schema) pick[key] = schema[key];
  }
  writeFileSync(process.env.DUMP_OUT!, JSON.stringify(pick, (_k, v) => (typeof v === "function" ? "[function]" : v), 2));
});
```

### `zz-diag.test.ts`

```
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import {
  TOOLCRAFT_FUNCTIONAL_PERFORMANCE_COVERAGE_POLICY,
  validateToolcraftPerformanceCoverage,
} from "@/toolcraft/runtime";
import { validateProductAcceptanceCoverage } from "./app-acceptance";
import { appPerformance } from "./app-performance";
import { appSchema } from "./app-schema";
import { getAgentWorklogValidationErrors } from "./app-acceptance.worklog-test-utils";

it("diag", () => {
  const out: Record<string, unknown> = {};
  out.acceptance = validateProductAcceptanceCoverage();
  out.performance = validateToolcraftPerformanceCoverage(
    appSchema,
    appPerformance,
    TOOLCRAFT_FUNCTIONAL_PERFORMANCE_COVERAGE_POLICY,
  );
  try {
    out.worklog = getAgentWorklogValidationErrors(
      readFileSync("docs/toolcraft/agent-worklog.md", "utf8"),
      { motionReferences: [] },
    );
  } catch (error) {
    out.worklog = String(error);
  }
  writeFileSync(process.env.DIAG_OUT!, JSON.stringify(out, null, 2));
});
```
