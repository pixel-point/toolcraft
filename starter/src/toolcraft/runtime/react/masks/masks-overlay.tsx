"use client";

import * as React from "react";
import { createControlHistoryGroupId } from "@/toolcraft/ui";

import {
  toolcraftMaskTargets,
  type EvaluatedToolcraftSoftEllipse,
  type ToolcraftMaskItem,
  type ToolcraftMaskReferenceFrame,
} from "../../modules/built-ins/masks/contracts";
import {
  evaluateToolcraftMasks,
  readToolcraftMaskItems,
} from "../../modules/built-ins/masks/core/geometry";
import {
  maskHandleFieldUpdates,
  type ToolcraftMaskHandleOperation,
} from "../../modules/built-ins/masks/core/handles";
import type { ResolvedToolcraftControlSectionSchema } from "../../schema/types";
import { useToolcraftStore } from "../app-shell/toolcraft-store-context";
import { useToolcraftSelector } from "../app-shell/use-toolcraft";
import { useToolcraftProductSceneFrame } from "../canvas/product-scene-surface";

export type ToolcraftMasksOverlayTargets = Readonly<{
  apply: string;
  items: string;
  selection?: string;
  show: string;
}>;

export type ToolcraftMasksOverlayProps = Readonly<{
  referenceFrame?: ToolcraftMaskReferenceFrame;
  targets?: ToolcraftMasksOverlayTargets;
}>;

type MaskHandleDrag = Readonly<{
  ellipse: EvaluatedToolcraftSoftEllipse;
  historyGroup: string;
  item: ToolcraftMaskItem;
  operation: ToolcraftMaskHandleOperation;
  pointerId: number;
  reference: ToolcraftMaskReferenceFrame;
  startPoint: Readonly<{ x: number; y: number }>;
}>;

type OverlaySnapshot = Readonly<{
  apply: boolean;
  rawItems: unknown;
  selectedId: string | null;
  show: boolean;
  zoom: number;
}>;

const HANDLE_OPERATIONS: readonly ToolcraftMaskHandleOperation[] = [
  "move",
  "radius",
  "stretch",
  "rotate",
];

const HANDLE_CURSORS: Readonly<Record<ToolcraftMaskHandleOperation, string>> = {
  move: "move",
  radius: "ew-resize",
  rotate: "grab",
  stretch: "ns-resize",
};

const HANDLE_LABELS: Readonly<Record<ToolcraftMaskHandleOperation, string>> = {
  move: "Move mask",
  radius: "Resize mask width",
  rotate: "Rotate mask",
  stretch: "Stretch mask height",
};

function snapshotsEqual(
  previous: OverlaySnapshot,
  next: OverlaySnapshot,
): boolean {
  return (
    previous.apply === next.apply &&
    previous.show === next.show &&
    previous.selectedId === next.selectedId &&
    previous.zoom === next.zoom &&
    Object.is(previous.rawItems, next.rawItems)
  );
}

function roundMaskFieldValue(
  field: "position" | "radius" | "stretch" | "rotation",
  value: number | Readonly<{ x: number; y: number }>,
): number | Readonly<{ x: number; y: number }> {
  if (field === "position" && typeof value === "object") {
    return {
      x: Math.round(value.x * 1000) / 1000,
      y: Math.round(value.y * 1000) / 1000,
    };
  }
  if (typeof value !== "number") {
    return value;
  }
  if (field === "radius") {
    return Math.round(Math.max(0.01, Math.min(1000, value)) * 10) / 10;
  }
  if (field === "stretch") {
    return Math.round(Math.max(0.01, Math.min(100, value)) * 1000) / 1000;
  }
  return Math.round(value * 2) / 2;
}

function hasCanvasMasksGuideSurface(
  sections: readonly ResolvedToolcraftControlSectionSchema[],
): boolean {
  const masksSection = sections.find(
    (section) => section.id === "runtime.masks",
  );
  const showControl = masksSection?.controls.show;

  return Boolean(showControl && showControl.disabled !== true);
}

function getHandleLocalPoint(
  ellipse: EvaluatedToolcraftSoftEllipse,
  reference: ToolcraftMaskReferenceFrame,
  operation: ToolcraftMaskHandleOperation,
  rotateStemLength: number,
): Readonly<{ x: number; y: number }> {
  const cx = ellipse.center.x - reference.x;
  const cy = ellipse.center.y - reference.y;
  if (operation === "move") {
    return { x: cx, y: cy };
  }
  const angle = (ellipse.rotationDegrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const localX = operation === "radius" ? ellipse.radiusX : 0;
  const localY =
    operation === "stretch"
      ? ellipse.radiusY
      : operation === "rotate"
        ? -ellipse.radiusY - rotateStemLength
        : 0;

  return {
    x: cx + localX * cos - localY * sin,
    y: cy + localX * sin + localY * cos,
  };
}

function getHandleStyle(
  operation: ToolcraftMaskHandleOperation,
  x: number,
  y: number,
  invScale: number,
  selected: boolean,
  enabled: boolean,
): React.CSSProperties {
  const baseSize = operation === "move" ? 12 : operation === "rotate" ? 11 : 10;
  const borderColor = enabled
    ? selected
      ? "#ff4d4f"
      : "rgba(255, 77, 79, 0.85)"
    : "rgba(255, 77, 79, 0.45)";

  return {
    background:
      operation === "move"
        ? borderColor
        : "#ffffff",
    border:
      operation === "move"
        ? "2px solid #ffffff"
        : `1.75px solid ${borderColor}`,
    borderRadius: operation === "move" || operation === "rotate" ? "9999px" : "2px",
    boxShadow: "0 1px 4px rgba(0, 0, 0, 0.45)",
    cursor: HANDLE_CURSORS[operation],
    height: baseSize,
    left: x,
    pointerEvents: "auto",
    position: "absolute",
    top: y,
    touchAction: "none",
    transform: `translate(-50%, -50%) scale(${invScale})`,
    width: baseSize,
    zIndex: 2,
  };
}

export function ToolcraftMasksOverlay({
  referenceFrame,
  targets = toolcraftMaskTargets,
}: ToolcraftMasksOverlayProps): React.JSX.Element | null {
  const store = useToolcraftStore();
  const productFrame = useToolcraftProductSceneFrame();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const dragRef = React.useRef<MaskHandleDrag | null>(null);

  const snapshot = useToolcraftSelector(
    (state): OverlaySnapshot => ({
      apply: state.values[targets.apply] === true,
      rawItems: state.values[targets.items],
      selectedId:
        targets.selection && typeof state.values[targets.selection] === "string"
          ? (state.values[targets.selection] as string)
          : null,
      show: state.values[targets.show] === true,
      zoom: state.canvas.zoom,
    }),
    snapshotsEqual,
  );

  const reference = React.useMemo<ToolcraftMaskReferenceFrame | null>(() => {
    if (referenceFrame) {
      return referenceFrame;
    }
    if (productFrame.kind !== "ready") {
      return null;
    }
    return {
      height: productFrame.rect.height,
      width: productFrame.rect.width,
      x: 0,
      y: 0,
    };
  }, [productFrame, referenceFrame]);

  const parsed = React.useMemo(() => {
    if (!snapshot.show || !reference || reference.width <= 0 || reference.height <= 0) {
      return null;
    }
    try {
      const items = readToolcraftMaskItems(snapshot.rawItems);
      if (items.length === 0) {
        return null;
      }
      const evaluated = evaluateToolcraftMasks(
        {
          [toolcraftMaskTargets.apply]: snapshot.apply,
          [toolcraftMaskTargets.items]: items,
        },
        reference,
      );
      return { evaluated, items };
    } catch {
      return null;
    }
  }, [reference, snapshot.apply, snapshot.rawItems, snapshot.show]);

  if (!parsed || !reference) {
    return null;
  }

  const zoomScale = Math.max(0.05, snapshot.zoom / 100);
  const invScale = 1 / zoomScale;
  const strokeWidth = 1.5 * invScale;
  const stemStrokeWidth = 1.25 * invScale;
  const dashArray = `${5 * invScale} ${4 * invScale}`;
  const rotateStemLength = 24 * invScale;

  const clientToReference = (
    event: Pick<React.PointerEvent, "clientX" | "clientY">,
    frame: ToolcraftMaskReferenceFrame,
  ): Readonly<{ x: number; y: number }> | null => {
    const container = containerRef.current;
    if (!container) {
      return null;
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }
    return {
      x: frame.x + ((event.clientX - rect.left) / rect.width) * frame.width,
      y: frame.y + ((event.clientY - rect.top) / rect.height) * frame.height,
    };
  };

  const beginDrag = (
    event: React.PointerEvent<HTMLDivElement>,
    item: ToolcraftMaskItem,
    ellipse: EvaluatedToolcraftSoftEllipse,
    operation: ToolcraftMaskHandleOperation,
  ): void => {
    if (event.button !== 0) {
      return;
    }
    const startPoint = clientToReference(event, reference);
    if (!startPoint) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);

    if (targets.selection && snapshot.selectedId !== item.id) {
      store.dispatch({
        history: "skip",
        target: targets.selection,
        type: "controls.setValue",
        value: item.id,
      });
    }

    dragRef.current = {
      ellipse,
      historyGroup: createControlHistoryGroupId(`mask-${item.id}-${operation}`),
      item,
      operation,
      pointerId: event.pointerId,
      reference,
      startPoint,
    };
  };

  const updateDrag = (event: React.PointerEvent<HTMLDivElement>): void => {
    const active = dragRef.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }
    const currentPoint = clientToReference(event, active.reference);
    if (!currentPoint) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    const updates = maskHandleFieldUpdates(
      active.operation,
      active.item,
      active.ellipse,
      active.reference,
      active.startPoint,
      currentPoint,
    );
    if (active.operation === "radius" && updates.length >= 2) {
      const roundedRadius = roundMaskFieldValue("radius", updates[0]!.value) as number;
      const compensatedStretch = roundMaskFieldValue(
        "stretch",
        (active.item.radius * active.item.stretch) / roundedRadius,
      ) as number;
      store.dispatch({
        fieldId: "radius",
        history: "merge",
        historyGroup: active.historyGroup,
        itemId: active.item.id,
        label: HANDLE_LABELS[active.operation],
        target: targets.items,
        type: "controls.setCollectionItemField",
        value: roundedRadius,
      });
      store.dispatch({
        fieldId: "stretch",
        history: "merge",
        historyGroup: active.historyGroup,
        itemId: active.item.id,
        label: HANDLE_LABELS[active.operation],
        target: targets.items,
        type: "controls.setCollectionItemField",
        value: compensatedStretch,
      });
      return;
    }
    const update = updates[0]!;
    store.dispatch({
      fieldId: update.field,
      history: "merge",
      historyGroup: active.historyGroup,
      itemId: active.item.id,
      label: HANDLE_LABELS[active.operation],
      target: targets.items,
      type: "controls.setCollectionItemField",
      value: roundMaskFieldValue(update.field, update.value),
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
    dragRef.current = null;
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-visible"
      data-slot="toolcraft-masks-overlay"
      ref={containerRef}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox={`0 0 ${reference.width} ${reference.height}`}
      >
        {parsed.evaluated.items.map((ellipse) => {
          const cx = ellipse.center.x - reference.x;
          const cy = ellipse.center.y - reference.y;
          const isSelected = snapshot.selectedId === ellipse.id;
          const stroke = !ellipse.enabled
            ? "rgba(255, 77, 79, 0.35)"
            : isSelected
              ? "#ff4d4f"
              : "rgba(255, 77, 79, 0.78)";

          return (
            <g
              data-mask-enabled={ellipse.enabled ? "true" : "false"}
              data-mask-id={ellipse.id}
              data-slot="toolcraft-mask-guide"
              key={ellipse.id}
              transform={`translate(${cx} ${cy}) rotate(${ellipse.rotationDegrees})`}
            >
              <ellipse
                cx={0}
                cy={0}
                fill="none"
                rx={ellipse.radiusX}
                ry={ellipse.radiusY}
                stroke={stroke}
                strokeDasharray={ellipse.enabled ? undefined : dashArray}
                strokeWidth={strokeWidth}
              />
              <line
                stroke={stroke}
                strokeWidth={stemStrokeWidth}
                x1={0}
                x2={0}
                y1={-ellipse.radiusY}
                y2={-ellipse.radiusY - rotateStemLength}
              />
            </g>
          );
        })}
      </svg>

      {parsed.items.map((item, index) => {
        const ellipse = parsed.evaluated.items[index];
        if (!ellipse) {
          return null;
        }
        const cx = ellipse.center.x - reference.x;
        const cy = ellipse.center.y - reference.y;
        return (
          <div
            aria-label={`Move mask ${index + 1}`}
            data-mask-id={item.id}
            data-slot="toolcraft-mask-body"
            data-toolcraft-canvas-handle={`mask-${item.id}-body`}
            key={`${item.id}:body`}
            onLostPointerCapture={endDrag}
            onPointerCancel={endDrag}
            onPointerDown={(event) => beginDrag(event, item, ellipse, "move")}
            onPointerMove={updateDrag}
            onPointerUp={endDrag}
            role="presentation"
            style={{
              background: "transparent",
              borderRadius: "50%",
              cursor: "grab",
              height: Math.max(16 * invScale, ellipse.radiusY * 2),
              left: cx,
              pointerEvents: "auto",
              position: "absolute",
              top: cy,
              touchAction: "none",
              transform: `translate(-50%, -50%) rotate(${ellipse.rotationDegrees}deg)`,
              transformOrigin: "center",
              width: Math.max(16 * invScale, ellipse.radiusX * 2),
              zIndex: 1,
            }}
          />
        );
      })}

      {parsed.items.map((item, index) => {
        const ellipse = parsed.evaluated.items[index];
        if (!ellipse) {
          return null;
        }
        const isSelected = snapshot.selectedId === item.id;

        return HANDLE_OPERATIONS.map((operation) => {
          const point = getHandleLocalPoint(
            ellipse,
            reference,
            operation,
            rotateStemLength,
          );
          return (
            <div
              aria-label={`${HANDLE_LABELS[operation]} ${index + 1}`}
              data-mask-handle-operation={operation}
              data-mask-id={item.id}
              data-slot="toolcraft-mask-handle"
              data-toolcraft-canvas-handle={`mask-${item.id}-${operation}`}
              key={`${item.id}:${operation}`}
              onLostPointerCapture={endDrag}
              onPointerCancel={endDrag}
              onPointerDown={(event) => beginDrag(event, item, ellipse, operation)}
              onPointerMove={updateDrag}
              onPointerUp={endDrag}
              role="presentation"
              style={getHandleStyle(
                operation,
                point.x,
                point.y,
                invScale,
                isSelected,
                ellipse.enabled,
              )}
            />
          );
        });
      })}
    </div>
  );
}

export function ToolcraftCanvasMasksLayer(): React.JSX.Element | null {
  const store = useToolcraftStore();
  const enabled = React.useMemo(
    () =>
      hasCanvasMasksGuideSurface(
        store.getCommittedState().schema.panels.controls?.sections ?? [],
      ),
    [store],
  );

  if (!enabled) {
    return null;
  }

  return <ToolcraftMasksOverlay />;
}
