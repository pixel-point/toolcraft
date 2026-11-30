# WIP notes: work-with-masks on the latest toolkit

Stopped on request before the task was finished (2026-11-30). This file says what exists, what was
measured, and what is still owed. Nothing under `starter/` or `examples/` was changed.

## What is in this folder

- `overlay/`: 168 files (1.7 MB). Every file of the rebuilt app that differs from, or is absent in,
  `starter/`. Six of them replace a starter file (`docs/toolcraft/agent-worklog.md`,
  `src/app/app-acceptance-data.ts`, `app-composition.tsx`, `app-performance.ts`, `app-schema.test.ts`,
  `app-schema.ts`); the other 162 are product additions.
- `assemble.sh <target>`: copies `starter/` (without `node_modules`, `dist`), applies `removed.txt`,
  lays `overlay/` over it.
- `removed.txt`: empty (comments only). The starter's neutral `src/app/app-schema.test.ts` is
  replaced, not deleted: in this app that file is a real product test ("Percent Hero composition
  schema", 8 tests), not the old starter template.
- NOT here yet: `REBUILD-REPORT.md`, `compare/`.

## Checks that ran, and their results

Original (`examples/work-with-masks`, `pnpm install --frozen-lockfile --ignore-workspace`):

- `tsc -p tsconfig.json --noEmit`: clean. `vite build`: ok.
- `vitest run src`: 7 failed, 573 passed, 9 skipped (4 files):
  - `app-performance.lifecycle.test.ts` x2 (package script `test:feature`; "Tier N" in docs);
  - `app-schema.test.ts` x2 ("retains the transferred WebGL renderer": `previewRenderer` is
    `canvas-2d`, test wants `webgl`; "declares production reload coverage": see next line);
  - `app-acceptance.base-coverage.test.ts` x2: `referenceFeatureInventory "reference.native-hero"
    status "intentionally-changed" requires userApprovedChangeReason.`;
  - `app-acceptance.product-worklog.test.ts` x1: missing "Risks" section (2 lines), Iteration 3 and 4
    "Verification must contain exactly one bare `npm run verify:delivery`" and "ordinary-product-work
    cannot carry performance request authority".

Pristine starter (copy outside the repo, fresh `pnpm install`): `tsc` exactly the 2 known errors
(`timeline-keyframe-row.tsx`, `timeline-panel.tsx`); `vitest run src` 711 passed; platform integrity,
full integrity, docs check and code health all pass.

Rebuilt (working copy; a fresh `assemble.sh` output was byte-compared to it with `diff -rq`: identical):

- `tsc -p tsconfig.json --noEmit`: only the 2 known toolkit errors.
- `vitest run src`: 5 failed, 767 passed, 9 skipped (3 files). All five also fail in the original:
  - `app-schema.test.ts` "retains the transferred WebGL renderer" (same reason as the original);
  - `app-schema.test.ts` "declares production reload coverage" and `base-coverage` x2: the original's
    `userApprovedChangeReason` line PLUS FIVE NEW LINES `Acceptance "hero.masks.items" /
    "hero.masks.handle.{move,rotate,size,stretch}" claims foreground.soft-ellipses proof but that
    capability is absent.` (see "Open decisions", masks);
  - `product-worklog`: the original's Risks x2 and performance-authority x2 lines PLUS 13 NEW LINES
    `Worklog entry "Decision Trail" at line N is outside Decision Trail; import the history or move
    the entry into that section.` (the history was imported, not rewritten; see below).
  - The original's two `app-performance.lifecycle` failures are gone (they were about old toolkit
    files and package scripts).
- `node scripts/check-toolcraft-integrity.mjs --platform-only`: passed (877 files).
- `node scripts/check-toolcraft-docs.mjs`: passed.
- `vite build`: ok, `dist` written.
- Full `check-toolcraft-integrity.mjs` and `check-toolcraft-code-health.mjs`: `Maximum call stack
  size exceeded` (`scripts/toolcraft-dom-type-children.mjs`, three.js types). With
  `--stack-size=200000` code health ran over 10 minutes without finishing. No findings obtained.
- `diff -rq starter <assembled>` (without `node_modules`, `dist`): the 6 files above differ, 41
  "Only in assembled" entries, nothing missing from the starter.
- NOT run: install and checks on a fresh assembly (only the byte comparison), any Playwright spec,
  `verify:delivery`.

## Changes made to the product, by cause

1. Product API (`product-base-validation.ts`): `defineToolcraft({ defaults, base, modules })`,
   `timelineModule({ defaultDurationSeconds: 8, mode: "playback" })`,
   `composeToolcraftApp(appSchema, { actions, renderer, scene })`; `modelPresentation: runtime`
   dropped; `persistence.key/version/include` dropped (key is now `toolcraft:toolcraft:state:v2`,
   was `toolcraft:work-with-masks-hero:state:v2`).
2. Canvas upload: `upload: true` -> `false`, no `mediaSourceModule()`. The latest schema needs
   `media.source` for upload and the latest harness then demands a `fileDrop` control with lifecycle
   proof; the product has no source-material flow (upload was the old starter default).
3. Background (`core/setup-export.md`, `core/runtime-boundary.md`: runtime owns both surfaces):
   `shouldIncludeToolcraftPreviewBackground` is gone, so `hero-params.ts` reads
   `export.includeBackground` alone in both canvas modes (the old helper returned false in Infinity);
   `.baseLayer` lost its hardcoded `background: #fff`; the mask pass no longer mixes the Background
   colour outside the circles (always premultiplied `src * coverage`). The scene, sky and finish
   chain are untouched. Residual: with masks off the frame is an opaque scene whose clear colour is
   still the Background colour under translucent sky stops (alpha through bloom/bokeh/GTAO would be
   a renderer rewrite).
4. Closed control union: `min`/`max` removed from three `vector` controls (camera position, haze
   glow position, mask item position). The old toolkit ignored them too.
5. Font picker has two new options (`tightest` -0.1em, `spacious` 1.75): added to the product's maps.
6. Acceptance data: `exportIntent.image` evidence is now structured (quote «экспорт делать не надо»
   carried from the product worklog; the primary chat message is NOT available, `messageRef` says so);
   `viewInteraction` uses `authority`; every renderer pass declares `sceneBounds: intrinsic`;
   unused `heroPreviewProductReadiness` (old free-text evidence, referenced nowhere) removed.
7. Product tests updated where they asserted old-toolkit facts: first sections are `Defaults`,
   `Settings` (was `Setup`); upload false and no `media.*` commands; persistence key; preview
   background in Infinity.
8. Worklog: `node scripts/toolcraft-journal.mjs import` ran (16 entries, `docs/agent-journal/`,
   byte-exact archive). The worklog text itself is unchanged.

Not carried from the example: its whole `src/toolcraft`, `scripts/`, e2e harness, configs,
`AGENTS.md`, `index.html`, `app-identity.ts` (starter's kept: appId `toolcraft`), `package.json`
(no product package is missing from the starter's; `cmdk` dropped), `pnpm-lock.yaml`, `.gitignore`,
`toolcraft-release.json`, `scripts/gallery-feature-catalog.json`,
`docs/toolcraft/gallery-migration-notes.json` (old gallery workflow). Four product migration scripts
(`scripts/hero-*.mjs`, `port-native-hero.mjs`, `refresh-hero-content.mjs`,
`restore-hero-brand-assets.mjs`) ARE carried.

## Measured so far: resolved schema, original against rebuilt

- Product sections and every product control (label, type, default, range, step, unit, options,
  applicability) are identical, except the removed vector `min`/`max`. Initial values identical;
  only `canvas.workspaceBackground: "dots"` is new. Presets identical (59 targets each).
- Runtime: new headerless `runtime.defaults` section holds Import/Export Settings; `runtime.setup`
  is titled `Settings` (was `Setup`); new `Workspace` select (Blanc / Dots); the old
  `infinityCanvas.disabledWhen export.includeBackground = false` is gone.
- Identity `work-with-masks` -> `toolcraft`; settings file `toolcraft-settings.json`; persistence
  slices lose `media`; commands lose `media.*`, gain the four collection commands.
- Browser smoke (headless Chromium, SwiftShader): both builds load without page errors and present
  the same canvas (3584x2160 backing, same CSS rect, zoom 100). No pixel comparison yet.

## Open decisions (not made for the owner)

- MASKS. The starter has `masksModule()` (`masks.apply`, `masks.show`, `masks.items`,
  `masks.selection`; items carry `id` and `edgeMetric`). Its docs never mention it, so the product's
  own masks were kept unchanged (`masks.enabled`, `masks.preview`, `masks.items`). But the protected
  harness (`src/app/acceptance/capability-proofs/masks.ts`) treats any acceptance row on
  `masks.items` as a claim on that module: the five new lines above. Clearing them means renaming
  the product's target or adopting the module (its section replaces the product's: other labels,
  ranges, defaults `false`/`[]`, "Show guides" has a different meaning). The module's
  `ellipse-distance` metric is the product's own formula.
- Background and upload choices in points 2 and 3 above.

## Not started

- The browser comparison (defaults, each preset, two more states, finite, Background off, Infinity,
  panel as shown, settings export and import across, font picker, typed canvas width).
- Presets: one click writes 59 `controls.setValue` with `history: "record"` (product code unchanged);
  what one Undo does on each side is NOT measured.
- The three known product bugs were not checked in a browser (no export and no gizmo here; the
  canonical-copy case to try is the mask handle drag).
- `REBUILD-REPORT.md`, `compare/`, the new Decision Trail entry for this rebuild.
- Product e2e specs (`e2e/product-*.spec.ts`) are carried unchanged: not adapted, not run.
- Live demo: `toolcraft.sh` is denied by this environment's network policy (proxy 403).

## Next steps

1. `assemble.sh <dir>`, `pnpm install --ignore-workspace`, then `tsc`, `vitest run src`, the two
   platform checks and `vite build` on that fresh folder.
2. Add one Decision Trail entry inside `## Decision Trail` (unique `Change ID`, `Active change:`),
   re-run `app-acceptance.product-worklog.test.ts`, make sure it adds no line of its own.
3. Serve both builds (`vite preview`) and drive them with one script. What works: pause with
   `[data-panel-id="timeline"] button[aria-label="Pause playback"]`, switch
   `[data-toolcraft-control-target="panels.timeline.extended"] [role=switch]`, focus
   `[role=slider][aria-label="Playback position"]`, press Home; toolbar `Zoom out` steps 10%;
   controls by `[data-toolcraft-control-target="..."]`; wait on the canvas
   `data-hero-render-count` / `data-hero-frame-progress`.
4. Write the report and `compare/` (under 15 MB), then the final commit.

## Traps met

- Software WebGL is slow: the first frame takes 30 to 40 s at the default view; zoom out before
  capturing many states.
- Chromium needs `--use-angle=swiftshader --enable-unsafe-swiftshader` and an explicit `proxy` for
  Google Fonts; ESM cannot import the preinstalled Playwright (use `createRequire`).
- The starter has no lockfile: a fresh install resolves newer React than the example's lockfile.
- `vercel.json` (carried) installs with `--frozen-lockfile`; the rebuilt app ships no lockfile.
- `README.md` is carried unchanged and still describes the old setup.
