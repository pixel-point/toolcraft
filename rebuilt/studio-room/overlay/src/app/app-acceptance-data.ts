import type {
  ToolcraftComponentAcceptance,
  ToolcraftControlSectionInventoryEntry,
  ToolcraftProductReadiness,
  ToolcraftTransferMode,
} from "./acceptance/types";
import { appSchema } from "./app-schema";
import { studioRoomTargets } from "./studio-room-values";

const persistenceSlices =
  appSchema.persistence.storage === "localStorage" ? appSchema.persistence.include : [];

export const appTransferMode: ToolcraftTransferMode = {
  animationIntent: { mode: "none" },
  mode: "new-toolcraft-app",
  referenceInputs: [],
};

export const appProductReadiness: ToolcraftProductReadiness = {
  exportIntent: {
    image: {
      // The original chat message is not part of this repository. The evidence is the
      // request as the product worklog recorded it; the earlier summary of the decision
      // read: "The user requested porting Studio Room without Apply or image/video
      // export, like Recraft Hero and Playground; built-in settings transfer remains."
      evidence: {
        messageRef:
          "docs/toolcraft/agent-worklog.md#iteration-2--toolcraft-gallery-deployment (Request, as recorded in the worklog)",
        messageText:
          "Replace Contour Field with this Recraft Studio Room, following the existing examples and Git-linked Vercel scheme. Remove Apply and artifact exports; retain Export Settings / Import Settings as in Hero and Fine Details.",
        quote:
          "Remove Apply and artifact exports; retain Export Settings / Import Settings as in Hero and Fine Details.",
        source: "user-message",
      },
      mode: "user-removed",
    },
    svg: { mode: "not-requested" },
    video: { mode: "not-requested" },
  },
  interactionOwnership: [
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The user requested an independent persistent fill for the inner wall.",
        source: "user-request",
      },
      id: "panel-studio-room-wall-fill",
      reason:
        "A panel color control owns the inner wall appearance without adding editor chrome over the output.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomWallFill,
    },
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The requested room effect is configured through the Toolcraft controls panel.",
        source: "user-request",
      },
      id: "panel-studio-room-properties",
      reason:
        "Panel controls provide precise persistent values without duplicating visitor motion.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomVanishing,
    },
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The user requested independent, persistent wall outline thickness controls.",
        source: "user-request",
      },
      id: "panel-studio-room-wall-border-width",
      reason:
        "Panel controls provide precise persistent non-spatial styling without duplicating editor chrome over the output.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomWallBorderWidth,
    },
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail:
          "The user requested independent, persistent wall outline color and opacity controls.",
        source: "user-request",
      },
      id: "panel-studio-room-wall-border-color",
      reason:
        "Panel controls provide precise persistent non-spatial styling without duplicating editor chrome over the output.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomWallBorderColorOpacity,
    },
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The user requested a persistent switch for the panel grid continuation.",
        source: "user-request",
      },
      id: "panel-studio-room-inner-grid-enabled",
      reason:
        "A panel switch owns whether the inherited Main Grid continuation appears inside the wall.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomInnerGridEnabled,
    },
    {
      alternative: {
        reason:
          "Canvas handles would add spatial editor chrome over the website-owned room output.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The user requested a precise persistent inward reach for the panel continuation.",
        source: "user-request",
      },
      id: "panel-studio-room-inner-grid-depth",
      reason: "A panel slider owns the continuation reach as a precise percentage value.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomInnerGridDepth,
    },
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The user requested a precise persistent decay curve for the panel continuation.",
        source: "user-request",
      },
      id: "panel-studio-room-inner-grid-falloff",
      reason: "A panel slider owns the exponent-shaped fade without adding canvas chrome.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomInnerGridFalloff,
    },
    {
      alternative: {
        reason: "Canvas controls would cover the website-owned room output with editor chrome.",
        surface: "canvas",
      },
      capability: "property-edit",
      evidence: {
        detail: "The user requested independent persistent opacity for the panel continuation.",
        source: "user-request",
      },
      id: "panel-studio-room-inner-grid-opacity",
      reason: "A panel slider owns the continuation layer opacity without changing the outer grid.",
      selectionScope: { mode: "global" },
      surface: "panel",
      target: studioRoomTargets.roomInnerGridOpacity,
    },
    {
      alternative: {
        reason: "Canvas upload and sorting chrome would obscure the live room preview.",
        surface: "canvas",
      },
      capability: "collection-edit",
      evidence: {
        detail: "The user requested an ordered image uploader for room tiles.",
        source: "user-request",
      },
      id: "panel-studio-room-tile-images",
      reason: "The built-in fileDrop is the single owner of upload, order, transform, and removal.",
      surface: "panel",
      target: studioRoomTargets.tilesImages,
    },
  ],
  mode: "product",
  productName: "Recraft Studio Room",
  productSummary:
    "A live Toolcraft controller for the website-owned Studio Room geometry, inner-grid continuation, grids, tiles, motion, depth trail, and ordered image set.",
  requestedBehavior:
    "Configure the Studio Room effect live, upload an ordered tile image set, reset through the standard Controls header, and transfer settings using the built-in Settings controls. No Apply or image/video export.",
  viewInteraction: {
    authority: {
      kind: "inspected-behavioral-reference",
      observedBehavior:
        "The inspected website section has fixed framing and no requested camera interaction.",
      referenceId: "docs/reference/source-manifest.json",
    },
    mode: "fixed-camera",
  },
};

type StudioRoomBrowserSpec = Extract<
  ToolcraftComponentAcceptance["browser"],
  Readonly<{ file: string }>
>["file"];

const compoundSpec = "e2e/product-studio-room-compound.spec.ts";
const gridStyleSpec = "e2e/product-studio-room-grid-style.spec.ts";
const mediaSpec = "e2e/product-studio-room-media.spec.ts";
const pointerMotionSpec = "e2e/product-studio-room-pointer-motion.spec.ts";
const previewSpec = "e2e/product-studio-room-preview.spec.ts";
const smoothnessSpec = "e2e/product-studio-room-smoothness.spec.ts";
const staticSpec = "e2e/product-studio-room-static.spec.ts";
const temporalSpec = "e2e/product-studio-room-temporal.spec.ts";
const trailSpec = "e2e/product-studio-room-trail.spec.ts";
const wallFillSpec = "e2e/product-studio-room-wall-fill.spec.ts";

// The spec file that holds each control's "updates the real Studio Room preview" scenario.
const studioRoomControlBrowserSpecs: Readonly<Record<string, StudioRoomBrowserSpec>> = {
  [studioRoomTargets.compositionButtonGap]: staticSpec,
  [studioRoomTargets.compositionFirstRowScale]: staticSpec,
  [studioRoomTargets.compositionLineGap]: staticSpec,
  [studioRoomTargets.compositionSecondRowScale]: staticSpec,
  [studioRoomTargets.fineGridColor]: gridStyleSpec,
  [studioRoomTargets.fineGridEnabled]: gridStyleSpec,
  [studioRoomTargets.fineGridOpacity]: staticSpec,
  [studioRoomTargets.fineGridSubdivision]: staticSpec,
  [studioRoomTargets.fineGridThickness]: staticSpec,
  [studioRoomTargets.gridColor]: gridStyleSpec,
  [studioRoomTargets.gridColumns]: staticSpec,
  [studioRoomTargets.gridDepthDivisions]: staticSpec,
  [studioRoomTargets.gridOpacity]: staticSpec,
  [studioRoomTargets.gridRows]: staticSpec,
  [studioRoomTargets.gridThickness]: staticSpec,
  [studioRoomTargets.motionEnabled]: pointerMotionSpec,
  [studioRoomTargets.motionParallax]: pointerMotionSpec,
  [studioRoomTargets.motionScrollNudge]: temporalSpec,
  [studioRoomTargets.motionSmoothness]: smoothnessSpec,
  [studioRoomTargets.roomDepth]: staticSpec,
  [studioRoomTargets.roomInnerGridDepth]: staticSpec,
  [studioRoomTargets.roomInnerGridEnabled]: gridStyleSpec,
  [studioRoomTargets.roomInnerGridFalloff]: staticSpec,
  [studioRoomTargets.roomInnerGridOpacity]: staticSpec,
  [studioRoomTargets.roomVanishing]: compoundSpec,
  [studioRoomTargets.roomWallBorderColorOpacity]: compoundSpec,
  [studioRoomTargets.roomWallBorderWidth]: staticSpec,
  [studioRoomTargets.roomWallFill]: wallFillSpec,
  [studioRoomTargets.tilesDevelop]: temporalSpec,
  [studioRoomTargets.tilesFog]: staticSpec,
  [studioRoomTargets.tilesHoverLift]: pointerMotionSpec,
  [studioRoomTargets.tilesInterval]: temporalSpec,
  [studioRoomTargets.tilesPerSurface]: staticSpec,
  [studioRoomTargets.tilesShuffleStyle]: temporalSpec,
  [studioRoomTargets.trailAmount]: trailSpec,
  [studioRoomTargets.trailEnabled]: trailSpec,
  [studioRoomTargets.trailFade]: trailSpec,
  [studioRoomTargets.trailStrength]: trailSpec,
};

function studioRoomControlAcceptance(
  target: string,
  componentType: ToolcraftComponentAcceptance["componentType"],
): ToolcraftComponentAcceptance {
  const file = studioRoomControlBrowserSpecs[target];
  if (!file) throw new Error(`No browser scenario is registered for ${target}.`);
  return {
    automated: true,
    automatedTestName: `${target} maps into the Studio Room v6 settings payload`,
    browser: {
      budget: "standard",
      file,
      testName: `browser: ${target} updates the real Studio Room preview`,
    },
    componentType,
    evidence: "product-output",
    expectedObservable: `Changing ${target} updates its matching Studio Room visual property in the native canvas.`,
    fixture: "Default Studio Room website preview",
    id: target,
    kind: "control",
    target,
    userAction: `Change ${target} in the Toolcraft panel.`,
  };
}

const studioRoomControlAcceptanceEntries: readonly ToolcraftComponentAcceptance[] = [
  studioRoomControlAcceptance(studioRoomTargets.compositionFirstRowScale, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.compositionSecondRowScale, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.compositionLineGap, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.compositionButtonGap, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.roomDepth, "slider"),
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomWallFill, "color"),
    automatedTestName: "Wall fill live-recolors only the Studio Room inner wall",
    expectedObservable:
      "Changing Wall fill updates the opaque inner back-wall rectangle without recoloring the outer room surfaces, grids, tiles, or border.",
    interactionId: "panel-studio-room-wall-fill",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomVanishing, "vector"),
    controlPartCoverage: ["vector.x", "vector.y"],
    interactionId: "panel-studio-room-properties",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomWallBorderWidth, "slider"),
    automatedTestName: "Border width updates the Studio Room wall outline independently",
    expectedObservable:
      "Changing Border width updates the website-owned wall outline thickness live and independently of the grid line treatment.",
    interactionId: "panel-studio-room-wall-border-width",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomWallBorderColorOpacity, "colorOpacity"),
    automatedTestName: "Border color live-recolors the Studio Room wall outline independently",
    controlPartCoverage: ["colorOpacity.hex", "colorOpacity.opacity"],
    expectedObservable:
      "Changing Border color live recolors the website-owned wall outline independently of the grid and fog styling.",
    interactionId: "panel-studio-room-wall-border-color",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomInnerGridEnabled, "switch"),
    automatedTestName: "Inner Grid Active toggles the panel continuation layer",
    expectedObservable:
      "Turning Active on makes the inherited Main Grid continuation appear inside the panel; turning it off removes the continuation.",
    interactionId: "panel-studio-room-inner-grid-enabled",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomInnerGridDepth, "slider"),
    automatedTestName: "Inner Grid Depth changes edge-inward continuation reach",
    expectedObservable:
      "Increasing Depth widens the continuation reach inward from all four panel edges as a percentage of the smaller panel side.",
    interactionId: "panel-studio-room-inner-grid-depth",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomInnerGridFalloff, "slider"),
    automatedTestName: "Inner Grid Falloff reshapes the continuation decay",
    expectedObservable:
      "Changing Falloff hardens or softens the inherited Main Grid continuation decay without continuing the Fine Grid.",
    interactionId: "panel-studio-room-inner-grid-falloff",
  },
  {
    ...studioRoomControlAcceptance(studioRoomTargets.roomInnerGridOpacity, "slider"),
    automatedTestName: "Inner Grid Opacity dims only the continuation layer",
    expectedObservable:
      "Lowering Opacity dims the panel continuation layer without changing the outer Main Grid or Fine Grid.",
    interactionId: "panel-studio-room-inner-grid-opacity",
  },
  studioRoomControlAcceptance(studioRoomTargets.gridColumns, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.gridRows, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.gridDepthDivisions, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.gridColor, "color"),
  studioRoomControlAcceptance(studioRoomTargets.gridOpacity, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.gridThickness, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.fineGridEnabled, "switch"),
  studioRoomControlAcceptance(studioRoomTargets.fineGridSubdivision, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.fineGridColor, "color"),
  studioRoomControlAcceptance(studioRoomTargets.fineGridOpacity, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.fineGridThickness, "slider"),
  {
    ...studioRoomControlAcceptance(studioRoomTargets.tilesPerSurface, "slider"),
    automatedTestName: "Per surface changes Studio Room density without shared tile edges",
    expectedObservable:
      "Changing Per surface changes rendered tile density while tiles never share edges; high density may report fewer tiles on coarse grids.",
  },
  studioRoomControlAcceptance(studioRoomTargets.tilesInterval, "slider"),
  {
    ...studioRoomControlAcceptance(studioRoomTargets.tilesShuffleStyle, "segmented"),
    optionCoverage: ["swap", "slide"],
  },
  studioRoomControlAcceptance(studioRoomTargets.tilesDevelop, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.tilesHoverLift, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.tilesFog, "slider"),
  {
    automated: true,
    automatedTestName: "tile image descriptors preserve media order and transforms",
    browser: {
      budget: "extended-io",
      file: mediaSpec,
      testName: "browser: tile images preserve upload order and transforms",
    },
    componentType: "fileDrop",
    evidence: "media-lifecycle",
    expectedObservable:
      "All 24 default images appear as attached thumbnails. Attached images are the exclusive ordered tile pool; removing all images leaves the room empty and Reset restores the default attachments.",
    fixture: "24 default WebPs plus a separately uploaded room WebP",
    id: studioRoomTargets.tilesImages,
    interactionId: "panel-studio-room-tile-images",
    kind: "control",
    mediaLifecycleCoverage: [
      "upload",
      "remove",
      "reset",
      "rotate",
      "flip",
      "transform-output",
      "reorder",
      "order-output",
    ],
    target: studioRoomTargets.tilesImages,
    userAction: "Upload, reorder, rotate, flip, remove, and Reset tile images.",
  },
  studioRoomControlAcceptance(studioRoomTargets.motionEnabled, "switch"),
  studioRoomControlAcceptance(studioRoomTargets.motionParallax, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.motionSmoothness, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.motionScrollNudge, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.trailEnabled, "switch"),
  studioRoomControlAcceptance(studioRoomTargets.trailAmount, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.trailStrength, "slider"),
  studioRoomControlAcceptance(studioRoomTargets.trailFade, "slider"),
];

export const appAcceptance: readonly ToolcraftComponentAcceptance[] = [
  ...studioRoomControlAcceptanceEntries,
  {
    automated: true,
    automatedTestName:
      "sends the current Canvas height only after the Studio Room preview is ready",
    browser: {
      budget: "standard",
      file: previewSpec,
      testName: "browser: Canvas height resizes the real Recraft Studio Room",
    },
    componentType: "text",
    evidence: "product-output",
    expectedObservable:
      "Changing Canvas height resizes both the Toolcraft artboard and the website-owned Studio Room section to the same pixel height.",
    fixture: "Recraft Studio Room preview at the default 1920 by 1080 size",
    id: "section.height",
    kind: "control",
    target: "canvas.size.height",
    userAction: "Enter a new value in Canvas height and commit it.",
  },
  {
    automated: true,
    automatedTestName: "infinity mode keeps the external preview on its exact scene bounds",
    browser: {
      budget: "standard",
      file: previewSpec,
      testName: "browser: infinity mode restores the exact finite Studio Room size",
    },
    componentType: "canvas",
    evidence: "viewport-side-effect",
    expectedObservable:
      "Infinity mode removes finite artboard clipping and disabling it restores the exact finite Studio Room preview size.",
    fixture: "Finite 1920 by 1080 Studio Room preview",
    id: "canvas.infinity",
    infinityCanvasCoverage: "mode-continuity-and-restoration",
    kind: "runtime",
    target: "canvas.infinity",
    userAction: "Enable Infinity canvas, then disable it again.",
  },
  {
    automated: true,
    automatedTestName: "declares production reload coverage for the Studio Room bridge",
    browser: {
      budget: "extended-io",
      file: previewSpec,
      testName: "browser: app restores exact canvas and panel workspace slices after reload",
    },
    componentType: "persistence",
    evidence: "persistence-state",
    expectedObservable:
      "Canvas size and zoom plus the Controls workspace are restored after a real browser reload.",
    fixture: "Changed Studio Room canvas height and Controls workspace",
    id: "persistence.reload",
    kind: "runtime",
    persistenceCoverage: "reload",
    persistenceSlices,
    target: "canvas.size.height",
    userAction:
      "Edit canvas height and zoom, collapse Controls, wait for persistence, and reload the page.",
  },
];

export const appControlSectionInventory: readonly ToolcraftControlSectionInventoryEntry[] = [
  {
    entity: "Studio Room center composition",
    entityId: "studio-room-center-composition",
    finiteSelectors: [],
    groupingReason:
      "The two row scales and two vertical gaps define the centered Figma title and CTA composition.",
    id: "center-composition",
    targets: [
      studioRoomTargets.compositionFirstRowScale,
      studioRoomTargets.compositionSecondRowScale,
      studioRoomTargets.compositionLineGap,
      studioRoomTargets.compositionButtonGap,
    ],
    title: "Center Composition",
  },
  {
    entity: "Studio Room geometry",
    entityId: "studio-room-geometry",
    finiteSelectors: [],
    groupingReason:
      "Depth, vanishing point, wall fill, and wall border together define the room's terminal face.",
    id: "room",
    targets: [
      studioRoomTargets.roomDepth,
      studioRoomTargets.roomVanishing,
      studioRoomTargets.roomWallFill,
      studioRoomTargets.roomWallBorderWidth,
      studioRoomTargets.roomWallBorderColorOpacity,
    ],
    title: "Room",
  },
  {
    entity: "Studio Room inner grid continuation",
    entityId: "studio-room-inner-grid",
    finiteSelectors: [
      {
        affectedTargets: [],
        reason:
          "Active decides whether the continuation exists; Depth, Falloff, and Opacity apply only while it is on.",
        role: "branch",
        target: studioRoomTargets.roomInnerGridEnabled,
      },
    ],
    groupingReason:
      "Activation, edge-inward depth, exponent falloff, and layer opacity define the Main Grid continuation inside the terminal wall.",
    id: "inner-grid",
    targets: [
      studioRoomTargets.roomInnerGridEnabled,
      studioRoomTargets.roomInnerGridDepth,
      studioRoomTargets.roomInnerGridFalloff,
      studioRoomTargets.roomInnerGridOpacity,
    ],
    title: "Inner Grid",
  },
  {
    entity: "Studio Room main grid",
    entityId: "studio-room-main-grid",
    finiteSelectors: [
      {
        reason: "Columns sets how many cells divide the ceiling and floor; no other control depends on the count.",
        role: "parameter",
        target: studioRoomTargets.gridColumns,
      },
      {
        reason: "Rows sets how many cells divide the side walls; no other control depends on the count.",
        role: "parameter",
        target: studioRoomTargets.gridRows,
      },
      {
        reason: "Depth divisions sets how many frames recede into the room; no other control depends on the count.",
        role: "parameter",
        target: studioRoomTargets.gridDepthDivisions,
      },
    ],
    groupingReason: "Grid divisions and line treatment define the tile-bearing room grid.",
    id: "main-grid",
    targets: [
      studioRoomTargets.gridColumns,
      studioRoomTargets.gridRows,
      studioRoomTargets.gridDepthDivisions,
      studioRoomTargets.gridColor,
      studioRoomTargets.gridOpacity,
      studioRoomTargets.gridThickness,
    ],
    title: "Main Grid",
  },
  {
    entity: "Studio Room fine grid",
    entityId: "studio-room-fine-grid",
    finiteSelectors: [
      {
        affectedTargets: [],
        reason:
          "Visible decides whether the fine grid is drawn; Subdivision, Color, Opacity, and Thickness apply only while it is on.",
        role: "branch",
        target: studioRoomTargets.fineGridEnabled,
      },
      {
        reason: "Subdivision sets how many fine lines split each main cell; no other control depends on the count.",
        role: "parameter",
        target: studioRoomTargets.fineGridSubdivision,
      },
    ],
    groupingReason:
      "Activation, subdivision, and line treatment define the aligned decorative grid.",
    id: "fine-grid",
    targets: [
      studioRoomTargets.fineGridEnabled,
      studioRoomTargets.fineGridSubdivision,
      studioRoomTargets.fineGridColor,
      studioRoomTargets.fineGridOpacity,
      studioRoomTargets.fineGridThickness,
    ],
    title: "Fine Grid",
  },
  {
    entity: "Studio Room tiles",
    entityId: "studio-room-tiles",
    finiteSelectors: [
      {
        reason: "Shuffle style changes only how a tile moves to its next cell.",
        role: "parameter",
        target: studioRoomTargets.tilesShuffleStyle,
      },
      {
        reason: "Per surface sets how many tiles each surface carries; no other control depends on the count.",
        role: "parameter",
        target: studioRoomTargets.tilesPerSurface,
      },
    ],
    groupingReason:
      "Count, shuffle timing, transition style, reveal, hover response, and fog define tile presentation.",
    id: "tiles",
    targets: [
      studioRoomTargets.tilesPerSurface,
      studioRoomTargets.tilesInterval,
      studioRoomTargets.tilesShuffleStyle,
      studioRoomTargets.tilesDevelop,
      studioRoomTargets.tilesHoverLift,
      studioRoomTargets.tilesFog,
    ],
    title: "Tiles",
  },
  {
    entity: "Studio Room tile image set",
    entityId: "studio-room-tile-images",
    finiteSelectors: [],
    groupingReason:
      "The uploader is the complete ordered source, transform, removal, and reset surface for tile images.",
    id: "tile-images",
    targets: [studioRoomTargets.tilesImages],
    title: "Tile Images",
  },
  {
    entity: "Studio Room motion",
    entityId: "studio-room-motion",
    finiteSelectors: [
      {
        affectedTargets: [],
        reason:
          "Active decides whether the room moves at all; every motion-dependent control applies only while it is on.",
        role: "branch",
        target: studioRoomTargets.motionEnabled,
      },
    ],
    groupingReason:
      "Activation, parallax, spring response, and scroll nudge define global room motion.",
    id: "motion",
    targets: [
      studioRoomTargets.motionEnabled,
      studioRoomTargets.motionParallax,
      studioRoomTargets.motionSmoothness,
      studioRoomTargets.motionScrollNudge,
    ],
    title: "Motion",
  },
  {
    entity: "Studio Room depth trail",
    entityId: "studio-room-depth-trail",
    finiteSelectors: [
      {
        affectedTargets: [],
        reason:
          "Active decides whether the trail is drawn; Amount, Strength, and Fade apply only while it is on.",
        role: "branch",
        target: studioRoomTargets.trailEnabled,
      },
      {
        reason: "Amount sets how many trail lines each main cell shows; no other control depends on the count.",
        role: "parameter",
        target: studioRoomTargets.trailAmount,
      },
    ],
    groupingReason:
      "Activation, line amount, peak opacity, and fade define the directional depth trail.",
    id: "depth-trail",
    targets: [
      studioRoomTargets.trailEnabled,
      studioRoomTargets.trailAmount,
      studioRoomTargets.trailStrength,
      studioRoomTargets.trailFade,
    ],
    title: "Depth Trail",
  },
];
