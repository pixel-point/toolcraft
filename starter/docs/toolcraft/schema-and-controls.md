# Schema & Controls Reference

Define the entire app workspace in `src/app/app-schema.ts` with `defineToolcraft({ defaults, base, modules })`.

## Minimal Example

```ts
import {
  defineToolcraft,
  imageExportModule,
  spatialViewModule,
  timelineModule,
  videoExportModule,
} from "@/toolcraft/runtime";
import appDefaults from "./app-defaults.json" with { type: "json" };
import { appIdentity } from "./app-identity";

export const appSchema = defineToolcraft({
  defaults: appDefaults,
  base: {
    identity: appIdentity,
    canvas: {
      enabled: true,
      draggable: true,
      upload: false,
      size: { width: 1200, height: 1200, unit: "px" },
      sizing: { mode: "editable-output" },
      renderScale: true,
    },
    panels: {
      controls: {
        title: "Controls",
        sections: [
          {
            id: "background",
            title: "Background",
            controls: {
              include: {
                type: "switch",
                target: "export.includeBackground",
                label: "Background",
                defaultValue: true,
                applicability: { mode: "always" },
              },
              color: {
                type: "color",
                target: "appearance.background",
                label: "Background color",
                defaultValue: "#0E1117",
                applicability: {
                  mode: "conditional",
                  all: [{ target: "export.includeBackground", equals: true }],
                },
              },
            },
          },
        ],
      },
    },
    toolbar: { history: true, radar: true, zoom: true, theme: true },
  },
  modules: [
    spatialViewModule(),
    timelineModule({ mode: "playback", defaultDurationSeconds: 3 }),
    imageExportModule(),
    videoExportModule(),
  ],
});
```

## Built-in Modules (`@/toolcraft/runtime`)

Include only the modules the app needs:

- `imageExportModule()` — adds Image Export settings (PNG/JPG + resolution) and sticky `Copy PNG` + `Export PNG/JPG` buttons. Consumes `scene.rasterFrameRenderer`.
- `videoExportModule()` — adds Video Export settings (MP4/WebM + resolution) and sticky `Export MP4/WebM` button. Requires `timelineModule(...)` and consumes `scene.rasterFrameRenderer`.
- `svgExportModule()` — adds SVG export (`Export SVG` + `SVG` format option when paired with `imageExportModule()`) and sticky `Copy SVG` button (copies clean `<svg>` markup directly for Figma or agents). Consumes `scene.vectorFrameRenderer`. **Enable `svgExportModule()` only and always when the entire product graphic is purely vector/SVG** (never for raster, WebGL, 3D, shader, photo, or mixed scenes so `Export SVG` and `Copy SVG` never appear on non-vector output).
- `timelineModule({ mode: "playback" | "keyframes", defaultDurationSeconds?: number })` — enables the top Timeline bar (Play/Pause, scrub, Duration, Loop, and optional keyframe tracks).
- `spatialViewModule()` — enables 3D view/orbit support (`orientationGizmo` control + direct canvas orbit).
- `mediaSourceModule()` — enables image/file upload into the runtime media repository (`fileDrop` control and/or canvas drag-and-drop).
- `model3dModule()` — enables 3D model upload (GLB/GLTF/OBJ/STL/ZIP) with runtime appearance preservation.
- `layersModule()` — enables the Layers panel (use only when the user explicitly requests a layer workflow).
- `masksModule({ guideSurface: "canvas" })` — adds the built-in **Masks** section (`Masks  −  +` repeatable soft ellipse items with Position, Radius, Stretch, Rotation, Feather, Opacity, and Active controls, plus bottom `Apply` / `Show` toggles that automatically appear once at least one mask is added) and auto-mounts interactive canvas guides & drag handles (`ToolcraftMasksOverlay`). Always use this module whenever the user asks for masks or interactive cropping instead of authoring custom mask controls.
- `canvasEditingModule()` — enables runtime canvas editing tools.

## Built-in Control Types

Prefer built-in controls before writing custom ones. Every control requires `type`, `target` (unique dotted state key), `defaultValue`, `label` (or `label: false` for compact controls like `orientationGizmo` / `actions`), and `applicability`:

| `type` | Purpose | Key Props |
| --- | --- | --- |
| `slider` | Continuous or discrete numeric value | `min`, `max`, `step`, `unit?`, `variant?: "continuous" \| "discrete"`, `markers?`, `editableRange?` |
| `rangeSlider` | Lower/upper numeric interval | `min`, `max`, `step`, `defaultValue: { lower, upper }` |
| `rangeInput` | Start/end numeric input pair | `defaultValue: { start, end }` |
| `color` | Hex color picker | `defaultValue: "#RRGGBB"` |
| `colorOpacity` | Hex color + opacity (0..100) | `defaultValue: { hex: "#RRGGBB", opacity: 100 }` |
| `gradient` | Multi-stop linear/radial gradient | `defaultValue: { gradientType, angle, stops }` |
| `palette` | Color family + shade picker | `defaultValue: { family, shade }` |
| `switch` | Boolean toggle | `defaultValue: boolean` |
| `checkbox` | Boolean checkbox | `defaultValue: boolean` |
| `select` | Dropdown choice list | `options: [{ label, value }]`, `defaultValue` |
| `segmented` | Compact 2–4 option pill selector | `options: [{ label, value, color? }]`, `defaultValue` |
| `tabs` | Section sub-tabs switching controls | `options: [{ label, value }]`, `defaultValue` |
| `vector` | 2D XY pad (`x`, `y`) | `defaultValue: { x, y }`, `min?`, `max?` |
| `orientationGizmo` | 3D camera/object orbit pose | `target: "view.orbit"`, `label: false`, `defaultValue: DEFAULT_TOOLCRAFT_ORIENTATION_POSE` |
| `curves` | Tone/response curve editor | `variant?: "rgb" \| "single"`, `defaultValue` |
| `channelMixer` | RGB channel matrix | `defaultValue` |
| `fontPicker` | Typography (family, weight, size, color, etc.) | `defaultValue` |
| `text` | Text input or multiline textarea | `defaultValue: string`, `multiline?: boolean` |
| `anchorGrid` | 3×3 alignment grid | `defaultValue` |
| `fileDrop` | Image, file, or 3D model upload | `assetKind?: "image" \| "file" \| "model"`, `multiple?: boolean` |
| `imagePicker` | Preset thumbnail grid | `options`, `columns?: 2 \| 3 \| 4` |
| `collectionActions` | User add/remove repeatable items | `itemControls`, `defaultValue: []`, `selectionTarget?` |
| `sourceCollection` | Runtime-owned repeatable items | `itemControls`, `defaultValue: []` |
| `actions` | Inline or section trigger buttons | `actions: [{ value, label, icon?, variant? }]`, `defaultValue: null` |

### Discrete vs Continuous Sliders

- Use `variant: "continuous"` (default) for smooth float parameters (`Peak Height`, `Roughness`, `Opacity`).
- Use `variant: "discrete"` with `step: 1` for small integer domains like `Octaves` (`1..6`); for larger integer ranges like `Seed` (`1..99`), `step: 1` with `variant: "continuous"` keeps the track clean without overcrowded ticks.

### Segmented vs Select Gotcha

- `segmented` enforces short labels (max ~9 chars per option, ~24 chars total). If any option label is longer (e.g., `"Crystalline"`, `"Topographic"`), use `type: "select"` instead.
- `orientationGizmo` uses `DEFAULT_TOOLCRAFT_ORIENTATION_POSE` (`{ yaw: number, pitch: number, roll: number }` in radians), exported from both `@/toolcraft/runtime` and `@/toolcraft/runtime/react`, with `target: "view.orbit"` and `label: false`.
- Color controls store canonical hex strings (`"#RRGGBB"`). Pair two related colors side by side by setting `layout: "inline"` or putting them consecutively; always read `String(state.values[target] ?? fallback)`.

## Conditional Visibility (`applicability`)

Hide controls that do not apply in the current state:

```ts
contourDensity: {
  type: "slider",
  target: "material.contourDensity",
  label: "Contour Density",
  min: 4,
  max: 40,
  step: 1,
  defaultValue: 16,
  applicability: {
    mode: "conditional",
    all: [{ target: "material.contourLines", equals: true }],
  },
}
```

Supported predicate operators: `equals`, `notEquals`, `oneOf`, `notOneOf`, `greaterThan`, `greaterThanOrEqual`, `lessThan`, `lessThanOrEqual`. Hidden control values are automatically preserved when toggled off and back on.

## Runtime Targets & Defaults

- **Background**: `export.includeBackground` (`boolean`) and `appearance.background` (`"#RRGGBB"`). Runtime renders the finite/Infinity backdrop automatically behind `scene.canvasContent`.
- **Render Scale**: setting `canvas.renderScale: true` adds the standard resolution scale control (`canvas.renderScale`, values `1` or `2`).
- **Setup & Defaults**: runtime automatically provides the Setup/Settings section (aspect ratio, width/height, Infinity toggle, `Save as Defaults`). Keep `defaults: appDefaults` wired to `src/app/app-defaults.json` (`null` initially, or a valid snapshot saved by the app).
- **Section Organization**: group controls by user task (e.g., `Background`, `Terrain`, `Motion`, `Material`), keep labels short and clear, and put extra explanation in `description` (shown as a help tooltip).
