# Toolcraft App Guide

This is a standalone Toolcraft creative tool app. The Toolcraft runtime (`src/toolcraft/`) owns the editor shell, canvas framing (finite and Infinity modes), Background layer, controls panel, toolbar, history (Undo/Redo), timeline, layers, workspace persistence, and artifact export. Your job is to build the product schema, visual renderer, and export frame renderer cleanly and fast.

## Edit Surface & Core Rules

- **Author product code in `src/app/`**:
  - `src/app/app-schema.ts` — define the app with `defineToolcraft({ defaults, base, modules })` from `@/toolcraft/runtime`. Keep the `app-defaults.json` import (`defaults: appDefaults`).
  - `src/app/app-composition.tsx` — wire ports with `composeToolcraftApp(appSchema, ports)` from `@/toolcraft/runtime/react`.
  - Add supporting modules (shaders, engines, math, helpers, `*.module.css`) under `src/app/` freely.
- **Do not edit `src/toolcraft/` or `src/routes/`**: the route already mounts `ToolcraftApp` and local `Save as Defaults`.
- **Use built-in Toolcraft schema controls**: never recreate controls, panels, toolbar, timeline, or canvas chrome by hand, never import private paths below `@/toolcraft/ui/components/**`, and never use native `<input type="range|color|checkbox|radio|file">` or `<select>` for app controls.
- **Keep `scene.canvasContent` transparent foreground only**: runtime owns the finite/Infinity Background behind your canvas. Never draw an opaque preview background inside `canvasContent`.
- **Use runtime export modules**: add `imageExportModule()` (default for visual apps — automatically provides `Image Export`, sticky `Copy PNG`, and `Export PNG/JPG`), `videoExportModule()` (when video export is requested — also requires `timelineModule`), and include `svgExportModule()` alongside `imageExportModule()` **only and always when the entire rendered graphic is purely vector/SVG** (automatically provides `Export SVG` and sticky `Copy SVG`; never enable `svgExportModule()` on raster, WebGL, Three.js, shader, photo, 3D model, or mixed raster+vector scenes). Supply deterministic `scene.rasterFrameRenderer` / `scene.vectorFrameRenderer`; never encode, copy, serialize, or download PNG/SVG/MP4 files directly in product code.
- **Use CSS Modules (`*.module.css`)** for any product styling; no global CSS or `<style>` injection.
- **Never write to `localStorage` or `indexedDB` directly**: runtime persists workspace state automatically.
- **Enable optional modules only when requested**: enable `layersModule()` only for explicit layer workflows; enable `timelineModule(...)` when the product is animated or exports video; enable `spatialViewModule()` + `orientationGizmo` for interactive 3D scenes; enable `masksModule({ guideSurface: "canvas" })` whenever the user requests masks, soft cutouts, or interactive cropping (never hand-build a custom Masks section or mask handle overlay).

## Basic Performance & Smooth Controls (Mandatory)

Controls must feel smooth and responsive while dragging — never laggy or stuttery:

1. **Retain GPU/canvas resources**: create WebGL contexts, Three.js scenes, geometries, shaders, materials, and offscreen buffers **once** on mount (outside React render) and dispose them on unmount. Never rebuild meshes, recompile shaders, or reallocate canvases on slider drag or per frame.
2. **Update uniforms/parameters in place**: slider and color edits should only update shader uniforms or lightweight draw parameters and trigger a single render pass.
3. **Avoid React re-render churn**: read state with `useToolcraftSelector` using narrow slices / shallow equality, or keep live render state in refs.
4. **Pause non-essential animation during viewport/orbit gestures**: use `useToolcraftViewportInteractionActive()` so pan/zoom/orbit stays responsive.
5. **Share one WebGL engine between preview and export**: `scene.rasterFrameRenderer` should reuse the retained engine (rendering into a target or resizing cleanly) rather than creating a new WebGL context per export frame.
6. **Honor `canvas.renderScale` and Infinity bounds**: use `useToolcraftProductSceneFrame()` for canonical scene dimensions and `scene.sceneBoundsProvider` so finite and Infinity modes share the same scene without clipping. For unbounded 3D/WebGL/shader scenes that can extend past any fixed surface in Infinity mode, pair `scene.infiniteCanvasContent` with `useToolcraftCanvasViewportFrame()` (`worldRect`) and always pass `gl.drawingBufferWidth`/`gl.drawingBufferHeight` to `gl.viewport(...)`.

## Verification Workflow

Keep verification fast and proportional — **never** run browser tests or full builds on routine small tweaks:

1. **Routine iterative edits** (default values, colors, labels, slider ranges, small shader/material tweaks, minor UI or schema adjustments):
   - Run **only `pnpm typecheck`** (incremental, < 1s).
   - **Skip** browser checks, Playwright, `pnpm build`, and `pnpm check` — the user sees updates immediately via Vite HMR.
2. **New major feature, rendering pipeline change, or bug/lag fix**:
   - Run `pnpm verify:quick -- --controls="Control A,Control B"` (~6–10s). It reuses a running dev server when available and checks only the named controls and their drag FPS.
3. **First app creation (or major architectural rewrite)**:
   - Run `pnpm verify` **once** when implementation is ready (~12–20s). It runs `pnpm check`, `pnpm build`, and a headless browser check verifying zero console/page errors, live canvas rendering, smooth slider drag FPS, switches, and real export downloads.
   - Fix any reported errors or laggy controls, re-run `pnpm verify`, and you are done.
   - Add unit tests under `src/app/*.test.ts` only when helpful for pure math/state logic (`pnpm test`). Do not maintain acceptance inventories, worklogs, or per-control e2e files unless explicitly asked.

## Local Docs

Read whichever focused reference you need (reading multiple files in parallel is fine):

- `docs/toolcraft/schema-and-controls.md` — `defineToolcraft`, modules, built-in controls, conditional `applicability`, defaults.
- `docs/toolcraft/canvas-and-export.md` — `composeToolcraftApp`, `useToolcraftProductSceneFrame`, 3D orbit, timeline, Infinity canvas, PNG/SVG/Video export.
- `docs/toolcraft/performance-and-verification.md` — keeping controls smooth at 60 FPS and using `pnpm check` / `pnpm verify` / `pnpm verify:quick`.
- `docs/toolcraft/custom-controls.md` — registering a custom control via `controls.renderers` when no built-in fits.
