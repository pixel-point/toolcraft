import type { ToolcraftActionSchema } from "../schema/types";
import type { ToolcraftStillExportFormat } from "./artifact-export-settings";

export const TOOLCRAFT_COPY_PNG_ACTION_VALUE = "copy.png" as const;
export const TOOLCRAFT_COPY_SVG_ACTION_VALUE = "copy.svg" as const;

const runtimeCopyPngAction: ToolcraftActionSchema = Object.freeze({
  icon: "copy",
  label: "Copy PNG",
  role: "copy-output",
  value: TOOLCRAFT_COPY_PNG_ACTION_VALUE,
  variant: "outline",
});

const runtimeCopySvgAction: ToolcraftActionSchema = Object.freeze({
  icon: "copy",
  label: "Copy SVG",
  role: "copy-output",
  value: TOOLCRAFT_COPY_SVG_ACTION_VALUE,
  variant: "outline",
});

export function isToolcraftRuntimeClipboardAction(
  action: ToolcraftActionSchema,
): boolean {
  return (
    action.role === "copy-output" &&
    (action.value === TOOLCRAFT_COPY_PNG_ACTION_VALUE ||
      action.value === TOOLCRAFT_COPY_SVG_ACTION_VALUE)
  );
}

/** Typed backend actions remain in the schema for capability-specific proof. */
export function getToolcraftVisibleExportActions(
  actions: readonly ToolcraftActionSchema[],
): readonly ToolcraftActionSchema[] {
  const hasExportImage = actions.some(({ role }) => role === "export-image");
  const hasExportSvg = actions.some(({ role }) => role === "export-svg");
  const baseActions = hasExportImage
    ? actions.filter(({ role }) => role !== "export-svg")
    : actions;

  const copyActions: ToolcraftActionSchema[] = [];
  if (
    hasExportImage &&
    !baseActions.some(
      (action) =>
        action.value === TOOLCRAFT_COPY_PNG_ACTION_VALUE ||
        action.label === "Copy PNG",
    )
  ) {
    copyActions.push(runtimeCopyPngAction);
  }
  if (
    hasExportSvg &&
    !baseActions.some(
      (action) =>
        action.value === TOOLCRAFT_COPY_SVG_ACTION_VALUE ||
        action.label === "Copy SVG",
    )
  ) {
    copyActions.push(runtimeCopySvgAction);
  }

  return copyActions.length > 0 ? [...copyActions, ...baseActions] : baseActions;
}

export function resolveToolcraftStillExportAction(
  action: ToolcraftActionSchema,
  actions: readonly ToolcraftActionSchema[],
  format: ToolcraftStillExportFormat | null,
): ToolcraftActionSchema {
  if (action.role !== "export-image" || format !== "svg") return action;
  const svgAction = actions.find(({ role }) => role === "export-svg");
  if (!svgAction) throw new Error("SVG export requires the svg-export capability.");
  return svgAction;
}
