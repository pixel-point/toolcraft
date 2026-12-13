"use client";

import * as React from "react";

import {
  getToolcraftViewportWorldRect,
  type ToolcraftCanvasViewportDimensions,
} from "../../scene/canvas-world-geometry";
import type { ToolcraftSceneRect } from "../../scene/scene-bounds";
import { useCanvasViewportTransform } from "./canvas-viewport-world";
import { useToolcraftCanvasFrame } from "./use-toolcraft-canvas-frame";

export type ToolcraftCanvasViewportFrame =
  | Readonly<{
      kind: "ready";
      mode: "finite" | "infinite";
      offset: Readonly<{ x: number; y: number }>;
      scale: number;
      viewport: ToolcraftCanvasViewportDimensions;
      worldRect: ToolcraftSceneRect;
      zoom: number;
    }>
  | Readonly<{
      kind: "unmeasured";
      mode: "finite" | "infinite";
      offset: Readonly<{ x: number; y: number }>;
      scale: number;
      viewport: null;
      worldRect: null;
      zoom: number;
    }>;

type CanvasViewportSizeContextValue = Readonly<{
  size: ToolcraftCanvasViewportDimensions | null;
}>;

const CanvasViewportSizeContext =
  React.createContext<CanvasViewportSizeContextValue | null>(null);

function readViewportDimensions(
  element: HTMLElement,
): ToolcraftCanvasViewportDimensions | null {
  const rect = element.getBoundingClientRect();
  const width = rect.width > 0 ? rect.width : element.clientWidth;
  const height = rect.height > 0 ? rect.height : element.clientHeight;
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }
  return { height, width };
}

function viewportDimensionsEqual(
  previous: ToolcraftCanvasViewportDimensions | null,
  next: ToolcraftCanvasViewportDimensions | null,
): boolean {
  if (previous === next) return true;
  if (!previous || !next) return false;
  return (
    Math.abs(previous.width - next.width) < 0.25 &&
    Math.abs(previous.height - next.height) < 0.25
  );
}

/**
 * Observes CanvasShell's own viewport ref after DOM commit so initial layout
 * measurement and ResizeObserver attach synchronously on mount without
 * subscribing CanvasShell to pan/zoom updates.
 */
export function useCanvasViewportSize(
  viewportRef: React.RefObject<HTMLDivElement | null>,
): ToolcraftCanvasViewportDimensions | null {
  const [size, setSize] =
    React.useState<ToolcraftCanvasViewportDimensions | null>(null);

  React.useLayoutEffect(() => {
    const element = viewportRef.current;
    if (!element) {
      return undefined;
    }

    const syncSize = (): void => {
      const next = readViewportDimensions(element);
      setSize((previous) =>
        viewportDimensionsEqual(previous, next) ? previous : next,
      );
    };

    syncSize();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncSize)
        : null;
    observer?.observe(element);

    return () => {
      observer?.disconnect();
    };
  }, [viewportRef]);

  return size;
}

export function CanvasViewportSizeProvider({
  children,
  size,
}: Readonly<{
  children: React.ReactNode;
  size: ToolcraftCanvasViewportDimensions | null;
}>): React.JSX.Element {
  const value = React.useMemo<CanvasViewportSizeContextValue>(
    () => ({ size }),
    [size],
  );

  return (
    <CanvasViewportSizeContext.Provider value={value}>
      {children}
    </CanvasViewportSizeContext.Provider>
  );
}

/**
 * Returns the live visible CanvasShell viewport dimensions, active mode, pan/zoom
 * transform, and world-space viewport rectangle. Useful inside
 * `scene.infiniteCanvasContent` (and `scene.canvasContent`) so unbounded 3D,
 * WebGL, WebGPU, or shader scenes can render the exact visible Infinity viewport
 * without clipping at finite bounds caps or exceeding GPU drawing-buffer limits.
 */
export function useToolcraftCanvasViewportFrame(): ToolcraftCanvasViewportFrame {
  const context = React.useContext(CanvasViewportSizeContext);
  if (!context) {
    throw new Error(
      "useToolcraftCanvasViewportFrame must be used inside Toolcraft CanvasShell.",
    );
  }

  const transform = useCanvasViewportTransform();
  const canvasFrame = useToolcraftCanvasFrame();
  const mode = canvasFrame.kind;
  const scale = Math.max(0.01, transform.zoom / 100);
  const { size } = context;

  return React.useMemo<ToolcraftCanvasViewportFrame>(() => {
    const offset = { x: transform.offsetX, y: transform.offsetY };
    if (!size) {
      return {
        kind: "unmeasured",
        mode,
        offset,
        scale,
        viewport: null,
        worldRect: null,
        zoom: transform.zoom,
      };
    }

    return {
      kind: "ready",
      mode,
      offset,
      scale,
      viewport: size,
      worldRect: getToolcraftViewportWorldRect({
        offset,
        viewport: size,
        zoom: transform.zoom,
      }),
      zoom: transform.zoom,
    };
  }, [mode, scale, size, transform.offsetX, transform.offsetY, transform.zoom]);
}
