import type { ToolcraftControlSectionInventoryEntry } from "./acceptance/types";
import { crtControlSectionInventoryEntry } from "./app-crt-acceptance-data";
import {
  logoControlSectionInventoryEntry,
  logoScaleSectionInventoryEntry,
} from "./app-logo-acceptance-data";
import { GLOBE_BAND_ROWS } from "./globe-band-order";
import { GLOBE_TARGETS } from "./globe-constants";

const bandLayoutTargets = GLOBE_BAND_ROWS.flatMap(({ bandId }) => [
  GLOBE_TARGETS[`band${bandId}Position`],
  GLOBE_TARGETS[`band${bandId}Width`],
]);

const bandControlSectionInventoryEntries: readonly ToolcraftControlSectionInventoryEntry[] = [
  {
    entity: "Bands",
    entityId: "bands",
    finiteSelectors: [],
    groupingReason:
      "These controls edit the shared offset and dot-grid density for the four flat ribbons that wrap around the globe.",
    id: "bands",
    splitReason:
      "The Bands entity has more than ten controls after adding column spacing, so shared dot-grid controls are separated from per-band layout controls.",
    targets: [
      GLOBE_TARGETS.bandDistance,
      GLOBE_TARGETS.bandDotSize,
      GLOBE_TARGETS.bandColumnSpacing,
    ],
    title: "Bands",
    workflowStage: "shared-dot-grid",
  },
  {
    entity: "Bands",
    entityId: "bands",
    finiteSelectors: [],
    groupingReason:
      "These controls edit the vertical position and width of each individual flat ribbon while preserving the shared dot-grid settings.",
    id: "band-layout",
    splitReason:
      "The Bands entity has more than ten controls after adding column spacing, so per-band layout controls are separated from shared dot-grid controls.",
    targets: bandLayoutTargets,
    title: "Band Layout",
    workflowStage: "per-band-layout",
  },
];

export const appControlSectionInventory: readonly ToolcraftControlSectionInventoryEntry[] = [
  {
    entity: "Background inclusion",
    entityId: "background-inclusion",
    finiteSelectors: [
      {
        reason:
          "Background inclusion changes only whether the backdrop participates in preview and export; the color keeps its own entity.",
        role: "parameter",
        target: GLOBE_TARGETS.includeBackground,
      },
    ],
    groupingReason:
      "The include switch owns whether the product background participates in preview and export.",
    id: "background-inclusion",
    targets: [GLOBE_TARGETS.includeBackground],
    title: "Background",
  },
  {
    entity: "Background color",
    entityId: "background-color",
    finiteSelectors: [],
    groupingReason:
      "The color target owns the product backdrop color while the include switch owns visibility.",
    id: "background-color",
    targets: [GLOBE_TARGETS.background],
    title: "Background Color",
  },
  {
    entity: "Globe",
    entityId: "globe",
    finiteSelectors: [
      {
        reason:
          "Latitudes is a discrete ring count that changes only its own grid density.",
        role: "parameter",
        target: GLOBE_TARGETS.latitudeCount,
      },
    ],
    groupingReason:
      "These controls all edit the single generated globe object: body color, grid style, grid density, and axis orientation.",
    id: "globe",
    targets: [
      GLOBE_TARGETS.sphereColor,
      GLOBE_TARGETS.lineColor,
      GLOBE_TARGETS.latitudeCount,
      GLOBE_TARGETS.meridianCount,
      GLOBE_TARGETS.lineWidth,
      GLOBE_TARGETS.orientation,
    ],
    title: "Globe",
  },
  {
    entity: "Globe outline",
    entityId: "globe-outline",
    finiteSelectors: [
      {
        reason:
          "Outline toggles only the outer sphere circle and leaves every peer control relevant.",
        role: "parameter",
        target: GLOBE_TARGETS.outline,
      },
    ],
    groupingReason:
      "The outline switch owns only whether the synced sphere silhouette is drawn.",
    id: "globe-outline",
    targets: [GLOBE_TARGETS.outline],
    title: "Globe Outline",
  },
  crtControlSectionInventoryEntry,
  ...bandControlSectionInventoryEntries,
  logoControlSectionInventoryEntry,
  logoScaleSectionInventoryEntry,
  {
    entity: "Image export",
    entityId: "image-export",
    finiteSelectors: [
      {
        reason: "Image format changes only the encoding of the exported artifact.",
        role: "parameter",
        target: "export.image.format",
      },
      {
        reason: "Image resolution changes only the dimensions of the exported artifact.",
        role: "parameter",
        target: "export.image.resolution",
      },
    ],
    groupingReason:
      "Format and resolution are the paired runtime-owned settings for the requested image artifact.",
    id: "runtime.image-export",
    targets: ["export.image.format", "export.image.resolution"],
    title: "Image Export",
  },
];
