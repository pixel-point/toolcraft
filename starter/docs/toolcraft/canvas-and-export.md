# Canvas, 3D Orbit, Timeline & Export

Wire your product renderer and export callbacks in `src/app/app-composition.tsx` using `composeToolcraftApp(appSchema, ports)`.

## Composition Pattern

```tsx
import { composeToolcraftApp } from "@/toolcraft/runtime/react";
import { appSchema } from "./app-schema";
import { SceneCanvas } from "./SceneCanvas";
import { exportSceneFrame, getSceneBounds } from "./scene-engine";

export const appComposition = composeToolcraftApp(appSchema, {
  scene: {
    canvasContent: <SceneCanvas />,
    renderDefaultCanvasMedia: false,
    sceneBoundsProvider: ({ state }) => [getSceneBounds(state)],
    rasterFrameRenderer: {
      baseFileName: "my-tool",
      renderFrame: async (request) => {
        await exportSceneFrame(request);
      },
    },
  },
});
```

### Available Ports

- `scene.canvasContent`: React node rendered inside the runtime canvas surface (transparent foreground only).
- `scene.sceneBoundsProvider`: `({ state }) => [{ x, y, width, height }]` — declares the canonical product scene bounds in both finite and Infinity modes (also used to frame Infinity exports).
- `scene.rasterFrameRenderer`: `{ baseFileName, renderFrame }` — draws one deterministic frame onto `request.context` (`CanvasRenderingContext2D`) for PNG/JPG image export and MP4/WebM video export.
- `scene.vectorFrameRenderer`: `{ baseFileName, renderFrame }` — appends real vector SVG nodes into `request.container` for `svgExportModule()` (powers both `Export SVG` download and `Copy SVG` clipboard paste into Figma/agents). Wire this alongside `svgExportModule()` only and always when the entire rendered object is purely vector/SVG. Never wrap a raster `<image>` inside SVG.
- `scene.renderDefaultCanvasMedia`: set `false` when your canvas renders uploaded media itself.
- `scene.infiniteCanvasContent`: optional pointer-transparent preview layer that fills the full Infinity viewport (excluded from scene bounds and export) — use it for full-viewport backdrops or unbounded Infinity preview rendering of 3D/WebGL/shader scenes.
- `actions.onPanelAction`: handler for custom `actions` controls (`({ action, state, dispatch }) => ...`).
- `controls.renderers`: optional custom control renderer map.

## Reading State & Scene Frame in React

Import hooks from `@/toolcraft/runtime/react`:

- `useToolcraftProductSceneFrame()`: returns `{ kind: "ready", rect: { x, y, width, height }, ... }` (or pending). Size your `<canvas>` CSS to fill the scene frame (`width: 100%; height: 100%; display: block`) and compute backing pixels as `Math.round(rect.width * (zoom / 100) * renderScale * dpr)` (clamped responsibly to WebGL `MAX_TEXTURE_SIZE` if zoomed very far in).
- `useToolcraftCanvasViewportFrame()`: returns `{ kind: "ready", mode, viewport, offset, zoom, scale, worldRect }` (or `"unmeasured"`). Inside `scene.infiniteCanvasContent`, use `worldRect` (and `viewport` × `dpr` × `renderScale`) to render unbounded 3D/WebGL/shader scenes across the entire visible Infinity viewport with zero artboard/bounds clipping, while keeping `scene.canvasContent` mounted (e.g. `opacity: 0` in Infinity mode) for orbit pointer hit-testing and finite-mode continuity.
- **WebGL `gl.viewport` rule**: always call `gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)` instead of using requested `canvas.width`/`canvas.height`, so browser drawing-buffer clamping never clips the top/right edges on high-DPR or zoomed canvases.
- `useToolcraftSelector(selector, equalityFn?)`: subscribe to only the exact state fields your renderer needs so unrelated UI state does not cause re-renders.
- `useToolcraftEvaluatedValues()` / `useToolcraftEvaluatedValue(target)`: for `keyframes` timeline apps, always read keyframed controls through these helpers instead of raw `state.values`.
- `useToolcraftViewportInteractionActive()`: returns `true` during canvas pan/zoom/radar drag; freeze non-essential playback animation while active so viewport navigation stays silky smooth.

## 3D Orbit (`orientationGizmo` + Direct Canvas Drag)

When using `spatialViewModule()` and an `orientationGizmo` control targeting `"view.orbit"`:

1. Set default pose with `DEFAULT_TOOLCRAFT_ORIENTATION_POSE` (or `{ yaw, pitch, roll }` radians) from `@/toolcraft/runtime/react`.
2. Read pose with `readToolcraftOrientationPose(state.values["view.orbit"], defaultPose)`.
3. Wire direct canvas drag onto your `<canvas>` using `useToolcraftModelOrbitInteraction` (and onto `scene.infiniteCanvasContent`'s `<canvas>` with `pointer-events: auto` when using Infinity mode, so dragging anywhere across the viewport rotates the 3D scene):

```tsx
const orbit = useToolcraftModelOrbitInteraction<HTMLCanvasElement>({
  target: "view.orbit",
  // Omit hitTest so dragging anywhere on the 3D canvas (outside handles/masks) orbits smoothly.
  // Supply a custom hitTest only when selectable layers sit underneath the 3D surface.
});

return (
  <canvas
    ref={canvasRef}
    className={styles.canvas}
    data-toolcraft-model-orbit-surface="true"
    {...orbit}
  />
);
```

This keeps canvas drag, the 3D orientation gizmo, `Space` + drag pan, `Lock rotation`, Undo/Redo history, and Reset 100% synchronized.

## Soft Ellipse Masks (`masksModule`)

Whenever the user asks to add masks, soft cutouts, or interactive cropping, enable `masksModule({ guideSurface: "canvas" })` in `src/app/app-schema.ts`:

```ts
import { defineToolcraft, imageExportModule, masksModule } from "@/toolcraft/runtime";

export const appSchema = defineToolcraft({
  defaults: appDefaults,
  base: { /* ... */ },
  modules: [imageExportModule(), masksModule({ guideSurface: "canvas" })],
});
```

- **Panel & canvas overlay are built in**: the **Masks** section renders `Masks  −  +` first and automatically shows only the inline `Apply` / `Show` toggles at the bottom after at least one mask is added (no per-item `Active` toggle). When `Show` is enabled, `CanvasShell` automatically mounts `ToolcraftMasksOverlay` inside `ToolcraftProductSceneSurface` with crisp outline-only guides (no tinted background fill), direct drag anywhere inside an ellipse body (moving that mask without clicking through to the scene), and independent Width / Height / Move / Rotate handles with no proportional constraint (also exported from `@/toolcraft/runtime/react` if you need custom target scoping).
- **Evaluate masks once for preview and export**: call `getToolcraftEvaluatedMasks(state, { x: 0, y: 0, width: frame.width, height: frame.height })` from `@/toolcraft/runtime`.
  - **WebGL / WebGL2**: inject `TOOLCRAFT_WEBGL_MASK_GLSL` into your fragment shader, call `bindToolcraftWebGLMaskUniforms(gl, program, masks)` (or `createToolcraftWebGLMaskUniforms(masks)` for Three.js `ShaderMaterial`), and multiply foreground alpha/RGBA by `toolcraftMaskCoverage(vec2(uv.x * frame.width, (1.0 - uv.y) * frame.height))` before background compositing.
  - **Canvas 2D**: use `getToolcraftMasksCoverage(masks, point)` or draw evaluated ellipses from `masks.items`.
- **Keep `Show` editor-only**: `Apply` controls masked output in both live preview and `scene.rasterFrameRenderer` export; `Show` toggles only canvas editing guides.

## Seamless Forward-Only Timeline Loops

With `timelineModule({ mode: "playback", defaultDurationSeconds: 3 })`:

- Runtime's `TimelinePanel` advances `state.timeline.currentTimeSeconds` automatically while `state.timeline.isPlaying` is `true` — you do not need your own playback clock when the timeline is running.
- Use `getToolcraftTimelineLoopProgress({ currentTimeSeconds, durationSeconds })` from `@/toolcraft/runtime` to get normalized `[0, 1)` progress (or `request.timelineProgress` inside `rasterFrameRenderer`).
- Make periodic motion depend on `phase = progress * Math.PI * 2` (`sin(phase)`, `cos(phase)`) so frame `0` and frame `1` match seamlessly without reversing or jumping.

## Deterministic Raster Export (`rasterFrameRenderer`)

Exact `renderFrame(request)` signature (`ToolcraftProductExportFrameContext` from `@/toolcraft/runtime`):

```ts
type ToolcraftProductExportFrameContext = Readonly<{
  context: CanvasRenderingContext2D; // ALREADY transformed to world coords (scaleX/scaleY + -outputFrame.x/-outputFrame.y)
  frame: { x: number; y: number; width: number; height: number }; // product world rect (same as sceneBoundsProvider)
  pixelRatio: number; // export scale factor -> backing pixels = Math.round(frame.width * pixelRatio) x Math.round(frame.height * pixelRatio)
  signal: AbortSignal;
  state: ReadonlyToolcraftState;
  timeSeconds: number;
  timelineProgress: number; // [0, 1)
}>;
```

**World-coordinate drawing pattern (critical — avoids offset/scale bugs):**

```ts
// 1. Render retained WebGL canvas at exact backing pixel size (clamped to MAX_TEXTURE_SIZE):
const pixelW = Math.min(maxTex, Math.max(1, Math.round(request.frame.width * request.pixelRatio)));
const pixelH = Math.min(maxTex, Math.max(1, Math.round(request.frame.height * request.pixelRatio)));
engine.renderFrame(request.state, request.timelineProgress, pixelW, pixelH);

// 2. context is already scaled & translated to world coords — draw at frame.x / frame.y / frame.width / frame.height:
request.context.drawImage(
  engine.canvas,
  request.frame.x,
  request.frame.y,
  request.frame.width,
  request.frame.height,
);
```

- `sceneBoundsProvider` should return a world-centered rect matching `state.canvas.size`: `[{ x: -w / 2, y: -h / 2, width: w, height: h }]` (or tighter/wider content bounds when appropriate).
- Reuse your retained WebGL renderer across preview and export (`THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })`), restoring preview dimensions right after export. Never allocate a new `WebGLRenderer` per video frame.
- **Three.js shader note**: `THREE.WebGLRenderer` defaults to `SRGBColorSpace` output; when writing custom `ShaderMaterial`, either use `glslVersion: THREE.GLSL3` (for `dFdx`/`dFdy`/`transpose`) or standard GLSL ES 1.00 (`#extension` not needed in WebGL2), and avoid double gamma encoding if `THREE.Color` already converts hex sRGB → linear.
- **Built-in clipboard copy**: enabling `imageExportModule()` automatically adds a sticky `Copy PNG` button (copies transparent or background-composited PNG directly to the clipboard), and enabling `svgExportModule()` automatically adds a sticky `Copy SVG` button (copies clean `<svg ...>` markup without XML preamble for direct paste into Figma or AI agents). Do not hand-build custom Copy PNG / Copy SVG footer actions.

## Deterministic Vector Export (`vectorFrameRenderer`)

Whenever the **entire** rendered object/scene is purely vector (SVG), **always enable `svgExportModule()`** in `src/app/app-schema.ts` (alongside `imageExportModule()` if raster PNG/JPG is also supported) and supply `scene.vectorFrameRenderer`. Conversely, **do not enable `svgExportModule()`** for raster, WebGL, Three.js, shader, photo/image-filter, 3D model, or mixed raster+vector scenes — that ensures `Export SVG` and `Copy SVG` appear only when the output is wholly vector:

```ts
const SVG_NS = "http://www.w3.org/2000/svg";

// Inside composeToolcraftApp(appSchema, { scene: { ... } }):
vectorFrameRenderer: {
  baseFileName: "my-vector-tool",
  renderFrame: ({ container, frame, state, timelineProgress }) => {
    const doc = container.ownerDocument;
    // Append real SVG primitives (path, rect, circle, polyline, polygon, line, text, g, defs)
    // in canvas world coordinates matching `frame` ({ x, y, width, height }).
    const path = doc.createElementNS(SVG_NS, "path");
    path.setAttribute("d", buildVectorPath(state, frame, timelineProgress));
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", String(state.values["style.stroke"] ?? "#ffffff"));
    path.setAttribute("stroke-width", "2");
    container.append(path);
  },
},
```

- Runtime automatically owns the outer `<svg>` root, `width`/`height`/`viewBox`, optional Background `<rect>`, strict vector-only validation, `.svg` download (`Export SVG`), and clipboard copy (`Copy SVG`).
- Append only namespace-aware SVG vector primitives (`createElementNS("http://www.w3.org/2000/svg", ...)`); never embed `<image>`, `<foreignObject>`, `<canvas>`, `<script>`, or external URLs.
