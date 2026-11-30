# Studio Room on the latest toolkit — work in progress

Stopped on request before the report was written. The rebuilt app, its checks and the
comparison are finished and measured; **`REBUILD-REPORT.md` is the one deliverable that
does not exist yet.** Everything needed to write it is in this file and in `compare/`.

All numbers below were measured in the cloud session on 2026-11-30 (Linux, Node 22.23.5,
npm 10.9.9, headless Chromium build 1243). Nothing under `starter/` or `examples/` was changed.

## Done

- `overlay/` — complete: 111 files, every file of the rebuilt app that differs from or is
  absent in `starter/`. It type-checks and builds (see checks).
- `assemble.sh`, `removed.txt` — complete and exercised on a new folder.
- `compare/pictures/` — 23 side-by-side pictures (original | rebuilt | difference).
- `compare/data/` — `summary.json` (every comparison result), per-side raw reports,
  per-side settings files, and `schema/schema-{orig,rebuilt}.json`: the panel as each
  toolkit's own resolver produces it (every control with label, type, default, range,
  step, unit, options, condition).
- `compare/checks/` — the outputs of every check quoted below.
- `compare/tools/` — the scripts that produced all of the above.

## Half done

- Product browser specs: run on both sides, but the clean serial run of all 42 was cut
  off (18 of 42 done on the original, not started on the rebuilt). The earlier runs and
  re-runs are in `compare/checks/e2e-product-specs.txt` and are enough for the report.

## Not started

- `REBUILD-REPORT.md` (sections 1–5 of the task). Material: "Findings" below.
- The live demo check: `toolcraft.sh` and `studio-room-pixelpoint.vercel.app` are refused
  by this environment's network policy (HTTP 403 from the egress proxy). Not verified.

## Checks that ran, and their results

Fresh assembly = `assemble.sh` into a new folder, then `npm install` (lockfile from the overlay).

| Check | Original (`examples/studio-room`, own lockfile) | Pristine starter | Fresh assembly |
| --- | --- | --- | --- |
| `tsc -p tsconfig.json --noEmit` | 0 errors | the 2 known timeline errors | the same 2 errors, nothing else |
| `vitest run src` | 6 failed, 450 passed | 0 failed, 711 passed, 9 skipped | 4 failed, 723 passed, 9 skipped |
| `check-toolcraft-integrity.mjs --platform-only` | fails (`added docs/toolcraft/gallery-migration-notes.json`) | — | passes (877 files) |
| `check-toolcraft-docs.mjs` | — | — | passes |
| `vite build` | writes `dist` | — | writes `dist` |
| `check-toolcraft-integrity.mjs` (full, once) | fails, 3 findings | — | fails, 212 findings, all in product source |
| `check-toolcraft-code-health.mjs` (once) | fails, 4 line budgets + 2 boundary | — | fails, 4 line budgets + the same 212 |
| `node --test scripts/studio-room-assets.test.mjs` | — | — | 3 of 3 pass |
| `diff -rq starter <assembled>` | — | — | 56 lines, product files only |

The 4 vitest failures of the fresh assembly are failures the original already has:

1. `app-acceptance.base-coverage` › "requires acceptance coverage for every visible schema control"
2. `app-acceptance.base-coverage` › "requires generated product apps to publish a control section inventory"
   — both: the Tile Images row does not claim the default-asset coverage (`default-remove`, `default-reset`). Left alone.
3. `app-acceptance.product-worklog` › "requires product apps to replace the starter worklog…" — the legacy
   worklog has no Status/Renderer/… sections and has entries outside Decision Trail (51 messages on the old
   toolkit, 45 on the latest). Left alone; the new entry adds no message.
4. `app-schema.test` › "declares the controlled DOM preview inventory and bounded workload" — expects 10
   interaction-ownership entries, the product declares 9. Left alone.

The original's other 2 failures (`app-performance.lifecycle`: the gallery overlay's `test:feature` script, and
the worklog lacking the words "first delivery") pass on the latest toolkit: the overlay scripts are gone and
that test reads different text.

Product browser specs (42): original — 40 pass, `motion.smoothness` and `trail.fade` fail (they count
animation frames and fail the same way on the rebuilt). Rebuilt — 39 pass; the same two fail; and
"infinity mode restores the exact finite Studio Room size" fails because the latest recipe asserts
`productClipping` is empty and the section clips itself (6 clipping nodes reported: three SVGs, two DIVs and the `<section>`,
all `overflow: hidden`). Removing that clipping would change what the product shows in
Infinity mode, so it was not done.

## Findings (the material for REBUILD-REPORT.md)

### What the product is made of

`src/section/**` (the room: React DOM + SVG + `motion`, 16 files, 2805-line reference stylesheet),
`src/app/studio-room-*` and `use-studio-room-wall-fill-default.ts` (values, media bridge, the unused
iframe preview and its protocol, pipeline declaration), 25 fonts in `public/fonts/reference`, 24 WebP tile
images as data URLs, 10 product browser specs + 4 helpers, 6 product unit test files (including `app-schema.test.ts`), `scripts/studio-room-assets.test.mjs`,
`README.md`, `vercel.json`, `docs/reference`, `docs/superpowers`. 39 product controls: 28 sliders (6 discrete),
4 switches, 3 colours, 1 colour with opacity, 1 vector, 1 segmented, 1 file drop. No timeline, no layers, no
gizmo, no Background pair, no artifact export, no `<canvas>`.

### Changes made to the product, by cause

| Cause in the latest toolkit | Change |
| --- | --- |
| `product-base-validation.ts`: flat definition and `persistence.key/version/include` refused | `app-schema.ts`: `defineToolcraft({ defaults, base, modules: [mediaSourceModule()] })`; persistence keeps only `storage` and `additionalValueTargets` |
| `composeToolcraftApp` is the only way to a composition | `app-composition.tsx` rewritten through it (`scene: { canvasContent, renderDefaultCanvasMedia: false, sceneBoundsProvider }`) |
| **Product bug that only shows on the latest runtime**: the scene is mounted at the provider's world rectangle in finite mode too, and the artboard is centred on the origin | `getStudioRoomSceneBounds` returns `getToolcraftFiniteArtboardRect(size)` (x −w/2, y −h/2) instead of x 0, y 0. With the old value the section would sit half its size down-right and be clipped to a quarter |
| `ToolcraftDefaultPreparedImageAssetSchema` requires `ingressPolicy`, `position`, `sourceSize` | `studio-room-default-assets.ts` declares them; a 24-row table of pixel sizes, proven against the WebP headers by a new unit test |
| `ToolcraftImageAsset` requires `sourceSize` | fixtures in two product unit tests |
| Acceptance types: `ToolcraftUserRequestEvidence`, `ToolcraftViewInteractionAuthority`, `ToolcraftBrowserProof`, `finiteSelectors`, renamed Infinity coverage | `app-acceptance-data.ts`: structured export-removal evidence, fixed-camera authority, `{ file, testName, budget }` for all 42 rows (mapping taken from the dropped `scripts/gallery-feature-catalog.json`), `mode-continuity-and-restoration`, `finiteSelectors` on all 9 inventory entries (4 switches as branches; the segmented control and the 6 discrete sliders as parameters) |
| Every source/preview pass declares `sceneBounds` | both passes in `studio-room-preview-pipeline.ts`: `{ kind: "intrinsic", reason }` |
| Fresh install resolves csstype 3.2.4, which motion's `MotionStyle` rejects (the cause of the 2 known toolkit errors) | `pre-footer-room.tsx`: the back-wall style object is typed `MotionStyle` instead of `CSSProperties`. Type only |
| Identity is the generated one; `runtime.defaults` + "Settings" replace "Setup" | three product unit tests compare with `appIdentity` and the new leading section titles |
| Vector control edits each axis in its own field | `product-studio-room-compound.spec.ts` |
| Product test wrapper has no `setTimeout`; budget comes from the acceptance row | `product-studio-room-media.spec.ts` |
| Infinity recipe takes continuity transitions; a mouse drag pans only with Space | `product-studio-room-preview.spec.ts` |
| Worklog | `scripts/toolcraft-journal.mjs import` (8 entries, byte-exact archive in `docs/agent-journal`), one new Decision Trail entry, `Active change` moved to it |

Not carried over, with the reason: `src/toolcraft` and every protected file of the example; `cmdk`;
`package-lock.json` of the example (old dependency set; the overlay has a new one so that `vercel.json`'s
`npm ci` works); the gallery overlay's data — `toolcraft-release.json`, `scripts/gallery-feature-catalog.json`,
`docs/toolcraft/gallery-migration-notes.json` (only the old toolkit's `scripts/gallery-workflow/*` read them;
the last one makes even the original's own `--platform-only` check fail).

Deviation from what the three finished rebuilds settled: here `src/app/app-schema.test.ts` is a product test,
so it is overlaid, not deleted; `package.json` stays the starter's byte for byte (the product needs no package
the starter lacks).

### Original (old toolkit) does X; on the latest toolkit it does Y

Measured by `compare/tools/compare.cjs`, same steps on both builds, 2600×1300 viewport, DPR 1.

- **The scene is the same.** Section pictures are pixel-identical (0 of 2 073 600 pixels differ) at defaults,
  in four product states (geometry+colours; grid+tiles; composition; Motion off), after Reset controls, after
  a settings round trip, in finite mode and under pointer parallax (wall transform `matrix(1,0,0,1,139.776,-43.2)`
  and tile hover scales equal on both sides). All 39 product controls are identical in both resolved schemas
  and in the rendered panel. A first run showed 17 differing pixels on one rounded corner in three states;
  two runs of the *same* rebuilt build differ by the same 17 pixels, so it is rasterisation noise.
- Identity: `studio-room` / "Recraft Studio Room" → `toolcraft` / "Toolcraft" (page title, storage key
  `toolcraft:studio-room:state:v2` → `toolcraft:toolcraft:state:v2`, settings file
  `studio-room-settings.json` → `toolcraft-settings.json`).
- Panel top: buttons "Export Settings, Import Settings" inside a headerless Setup → "Import Settings,
  Export Settings" in their own headerless row, then a titled, collapsible, resettable **Settings** section.
- New **Workspace** select (Blanc / Dots, default Dots, target `canvas.workspaceBackground`); dots show behind the artboard.
- Vanishing point: one "x, y" value editor → one editor per axis plus a lock per axis. Pad mapping unchanged
  (press at 80 %/30 % gives 0.60, −0.40 on both).
- Infinity on: the section jumps so that its top-left corner is at the viewport centre (+960, +540) → the section stays where it was.
- Infinity off: the view is re-centred (offset back to 0, 0) → the current offset is kept.
- Mouse drag on the canvas pans → pans only with Space held.
- Typed canvas width 1600: 1600×1080, ratio becomes Custom → 1600×900, ratio stays 16:9. Typed height 1200:
  1600×1200 → 2133×1200. Choosing Custom: nothing extra → "Ratio width" / "Ratio height" fields appear, and a
  typed height keeps the custom ratio. The eight ratio options are the same.
- Settings file: version 2 (`appId, canvas, exportedAt, source, timeline, values, version`, 1.7 kB) →
  version 3 with `attachments` (24 media records) and `canvas.workspaceBackground` in `values` (19.6 kB).
  The 38 shared values are equal in both files, at defaults and after edits.
- Import across: each side refuses the other's file ("Could not import settings JSON."), changes nothing.
  The old toolkit accepts the new file once `appId` and `version` are rewritten (it ignores extra keys); the
  latest refuses the old file even with `appId` and `version` rewritten (exact envelope), and refuses its own
  file with a foreign `appId` or `version`.
- Default tile images: the old runtime gives them no `size` (the product maps that to 1×1); the latest gives
  the canvas size as scene geometry and the real pixels as `sourceSize`. Not visible.
- Same on both: no Background switch or colour, no export button or section, no Lock rotation, no Resolution
  scale, no Timeline switch; toolbar (Undo, Redo, Zoom out, Zoom in, Light theme, Center canvas); Reset
  controls and per-section Reset; Motion off hides the same 11 controls; reload restores values and canvas;
  pan and zoom do not reset the shuffled tiles on either side.

### For an embedder following the rebuilt app

Drop nothing and rename nothing among the 39 product controls: labels, defaults, ranges, steps, units,
options and conditions are unchanged. Add: Workspace select; per-axis value fields and axis locks on the
Vanishing point; Ratio width / Ratio height when the ratio is Custom. Move/rename: Import before Export, in
their own row; "Settings" title with collapse and reset. Behaviour the runtime now owns: scene placement by
world rectangle (centre origin) in both modes, Infinity without a jump, Space-held pan, aspect-preserving
typed size, format-3 settings with attachments and strict identity. No export and no Background on either side.

### Not verified

Live demo against the local original; real upload/reorder/transform flows beyond the product's own media
spec; themes; touch; other browsers; performance; `verify:delivery`; dev-only "Save State as Default". The
export-removal evidence quotes the request as the worklog recorded it — the original chat message is not in
the repository. Dependency versions differ between the two installs (react 19.2.8/19.3.1, @base-ui/react
1.8.0/1.9.0, vite 8.2.2/8.4.0; `motion` 11.18.2 on both) — see `compare/checks/dependency-versions.txt`.

## Exact next steps

1. Write `REBUILD-REPORT.md` from "Findings" and `compare/data/summary.json`; the control table can be
   regenerated from `compare/data/schema/*.json` (39 rows, all identical).
2. Optional: re-run the 42 product specs serially on both sides for a single clean count (about 7 minutes a side).
3. Look at the live demo from a machine that can reach `toolcraft.sh`.
4. Delete this file and replace the "WIP:" commit with the final one.

To reproduce: build `examples/studio-room` (`npm ci && npx vite build`), assemble + `npm install && npx vite build`,
serve both with `vite preview`, then `node compare/tools/compare.cjs <side> <url> <out> [--settings-from <dir>]`
for both sides and `python3 compare/tools/analyze.py <out> <dest>`.

## Traps

- `scripts/toolcraft-port.mjs` wants the port free on `::1` too; without an IPv6 loopback every Playwright
  run dies with "No free port found". Set `TOOLCRAFT_RESOLVED_TEST_PORT`.
- `cdn.playwright.dev` is blocked here; the starter resolves `@playwright/test` 1.65.1, whose Chromium cannot
  be downloaded. `npm install --no-save @playwright/test@1.63.0` matches the pre-installed browser.
- `page.goto(…, { waitUntil: "commit" })` followed at once by `page.reload()` sometimes fails with "Not attached
  to an active page" on both toolkits; the specs that die in ~100 ms are that race, not the app.
- The product raster used by the specs includes the Controls panel that overlaps the 1920-wide section in a
  1280-wide viewport; one panel-edge pixel settles about 0.8 s after load and can trip "baseline must remain stable".
- Pressing Space after clicking a switch toggles the switch; blur first when testing Space-drag.
- In Infinity mode on the old toolkit most of the section is off-screen, so lazy tile images make that one picture vary run to run.
- `vitest run src` also matches the starter's inert `e2e/fixtures/vgpu-physical-feedback/src/**` tests (9 skipped).
