import type { ToolcraftCanvasSize } from "../schema/types";
import type { ToolcraftSceneRect } from "./scene-bounds";

export type ToolcraftCanvasViewportDimensions = Readonly<{
  height: number;
  width: number;
}>;

export function getToolcraftFiniteArtboardRect(
  size: ToolcraftCanvasSize,
): ToolcraftSceneRect {
  return {
    height: size.height,
    width: size.width,
    x: -size.width / 2,
    y: -size.height / 2,
  };
}

/**
 * Projects the live CanvasShell viewport dimensions, pan offset, and zoom percentage
 * into the exact Toolcraft world-space rectangle visible on screen.
 * Matches CanvasViewportWorld's centered origin (`left: 50%; top: 50%`) and
 * `translate(offset.x, offset.y) scale(zoom / 100)` transform.
 */
export function getToolcraftViewportWorldRect(
  input: Readonly<{
    offset: Readonly<{ x: number; y: number }>;
    viewport: ToolcraftCanvasViewportDimensions;
    zoom: number;
  }>,
): ToolcraftSceneRect {
  const width = Math.max(
    1,
    Number.isFinite(input.viewport.width) ? input.viewport.width : 1,
  );
  const height = Math.max(
    1,
    Number.isFinite(input.viewport.height) ? input.viewport.height : 1,
  );
  const scale = Math.max(
    0.01,
    (Number.isFinite(input.zoom) ? input.zoom : 100) / 100,
  );
  const offsetX = Number.isFinite(input.offset.x) ? input.offset.x : 0;
  const offsetY = Number.isFinite(input.offset.y) ? input.offset.y : 0;

  return {
    height: height / scale,
    width: width / scale,
    x: (-width / 2 - offsetX) / scale,
    y: (-height / 2 - offsetY) / scale,
  };
}
