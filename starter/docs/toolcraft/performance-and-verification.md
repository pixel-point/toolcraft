# Performance & Verification

The primary quality goal for Toolcraft apps is that **controls never lag** and the app stays clean, responsive, and reliable without heavy verification ceremony.

## Basic Optimization Checklist (Always Apply)

1. **Zero resource rebuilds on slider drag**:
   - Create Three.js `WebGLRenderer`, `Scene`, `Camera`, `BufferGeometry`, `ShaderMaterial`, and Canvas 2D offscreen buffers **once** on mount.
   - Drive shape, displacement, noise, octaves, seed, style, colors, and effects via **GLSL uniforms** (or fast in-place updates) rather than recreating `BufferGeometry` / `ShaderMaterial` whenever a slider moves.
   - Keep vertex/mesh subdivisions sensible (e.g., 96×96 to 140×140 grid for displaced 3D meshes — crisp detail while staying well under 16ms per frame even on 2× render scale).
2. **Keep React out of the hot path**:
   - Use `useToolcraftSelector` with narrow equality checks (or read latest values from a ref inside a coalesced `requestAnimationFrame` callback).
   - Never call `setState` on every animation frame.
   - Coalesce rapid slider updates to at most one WebGL draw per animation frame when needed, while still rendering synchronously enough that dragging updates visibly in real time.
3. **Single retained WebGL context for preview + export**:
   - Export should reuse the live retained renderer (or one persistent lazily created export renderer) and copy pixels onto `request.context` via `drawImage`.
   - Always call `.dispose()` on geometries, materials, render targets, and renderer on unmount.
4. **Canvas 2D / Pixel filters**:
   - Avoid allocating new `ImageData`, `HTMLCanvasElement`, or large typed arrays on every slider tick — reuse preallocated buffers and resize only when dimensions actually change.
   - Move heavy per-pixel loops to WebGL fragment shaders whenever possible.

## Verification Commands

### 1. First App Creation: `pnpm verify`

Run once after completing the initial implementation:

```bash
pnpm verify
```

What it checks (typically ~15–25s total):
- `pnpm check` — fast static boundary check (<0.2s): confirms `defineToolcraft` / `composeToolcraftApp`, CSS Modules, no private UI imports, no hand-rolled native controls, no direct `localStorage` or manual export encoding.
- `pnpm build` — TypeScript typecheck (`tsc --noEmit`) + production Vite bundle (`vite build`).
- Headless Playwright verification against the production preview:
  - Zero `pageerror` and zero `console.error`.
  - Canvas renders non-empty visible output.
  - Real pointer drags on product sliders measuring `p50` / `p95` / `max` frame time (~FPS) and verifying live visual canvas change (fails if controls freeze or lag severely).
  - Real clicks on product switches (including conditional controls appearing/disappearing).
  - Real download verification for sticky Export buttons (PNG/JPG/SVG/MP4/WebM) with non-empty file bytes.
  - Reload check confirming clean restart.

### 2. Routine Iterative Edits: Typecheck Only (No Browser)

For ordinary follow-up tweaks (colors, defaults, labels, ranges, shader parameter tuning, minor control edits), **do not launch Playwright or a browser** and do not run full builds — Vite HMR shows the update live:

```bash
pnpm typecheck
```

With incremental TypeScript enabled, this finishes in under 1 second.

### 3. New Features, Render Changes, or Bug/Lag Fixes: Targeted Quick Check

Only when adding a substantial new control/effect workflow, changing the rendering pipeline, or fixing a runtime/lag bug, run the fast targeted check (~6–10s; automatically reuses your running dev server if active):

```bash
pnpm verify:quick -- --controls="Glitch Slice,Slice Count,Slice Shift"
```

Flags available on `verify` / `verify:quick`:
- `--controls="Name1,Name2"` — test only matching controls (toggles switches first so conditional child sliders are also measured).
- `--url http://127.0.0.1:3002` — attach directly to an already running server.
- `--export` / `--no-export` — force or skip export download checks.
- `--no-build` / `--no-typecheck` / `--no-reload` — skip steps when already checked.

### 4. Unit Tests (Optional)

Run `pnpm test` (`vitest run src --passWithNoTests`) only if you added unit tests for pure logic. Do not write boilerplate schema/acceptance meta-tests.
