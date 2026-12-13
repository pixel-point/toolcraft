import {
  getToolcraftRuntimeBackgroundColor,
  isToolcraftRuntimeBackgroundEnabled,
} from "../state/canvas-background-state";
import {
  downloadToolcraftArtifact,
  type ToolcraftArtifactDownloadRequest,
  type ToolcraftArtifactDownloadResult,
  type ToolcraftArtifactFileExtension,
} from "./artifact-download";
import { writeToolcraftPngToClipboard } from "./artifact-clipboard";
import type { ToolcraftArtifactExportRequest } from "./artifact-export-request";
import {
  resolveToolcraftImageExportResolution,
  resolveToolcraftImageExportSettings,
} from "./artifact-export-settings";
import { renderToolcraftArtifactFrame } from "./artifact-frame-renderer";
import { resolveToolcraftStillArtifactContentFrame } from "./still-artifact-content-frame";
import { createToolcraftArtifactFrameState } from "./artifact-frame-state";
import {
  ToolcraftSceneExportError,
  validateToolcraftArtifactSize,
} from "./export-frame";
import { ToolcraftArtifactExportError } from "./export-error";
import { getToolcraftImageExportSize } from "./export-sizing";

export type ToolcraftImageArtifactExportResult = Readonly<{
  byteLength: number;
  extension: ".jpg" | ".png";
  height: number;
  mediaType: "image/jpeg" | "image/png";
  width: number;
}>;

export type ToolcraftImageArtifactExportRequest = ToolcraftArtifactExportRequest &
  Readonly<{
    canvasFactory?: () => HTMLCanvasElement;
    downloadArtifact?: (
      request: ToolcraftArtifactDownloadRequest,
    ) => ToolcraftArtifactDownloadResult;
  }>;

export type ToolcraftImageArtifactCopyRequest = ToolcraftArtifactExportRequest &
  Readonly<{
    canvasFactory?: () => HTMLCanvasElement;
    copyArtifact?: (blobPromise: Promise<Blob>) => Promise<void>;
  }>;

type RenderedImageArtifact = Readonly<{
  blob: Blob;
  extension: ".jpg" | ".png";
  height: number;
  mediaType: "image/jpeg" | "image/png";
  width: number;
}>;

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mediaType: "image/jpeg" | "image/png",
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(
              new ToolcraftArtifactExportError({
                code: "image-encode-failed",
                message: "Toolcraft could not encode the image export.",
              }),
            );
          }
        },
        mediaType,
        mediaType === "image/jpeg" ? 0.95 : undefined,
      );
    } catch (error) {
      reject(
        new ToolcraftArtifactExportError(
          {
            code: "image-encode-failed",
            message: "Toolcraft could not encode the image export.",
          },
          { cause: error },
        ),
      );
    }
  });
}

async function renderToolcraftImageArtifactBlob(
  request: ToolcraftArtifactExportRequest &
    Readonly<{ canvasFactory?: () => HTMLCanvasElement }>,
  forcedFormat?: "png",
): Promise<RenderedImageArtifact> {
  request.signal.throwIfAborted();
  const format =
    forcedFormat ?? resolveToolcraftImageExportSettings(request.state).format;
  const resolution = forcedFormat
    ? resolveToolcraftImageExportResolution(request.state)
    : resolveToolcraftImageExportSettings(request.state).resolution;
  const frameState = createToolcraftArtifactFrameState(
    request.state,
    request.state.timeline.currentTimeSeconds,
  );
  const scenePlan = await resolveToolcraftStillArtifactContentFrame({
    boundsProvider: request.boundsProvider,
    getContentBounds: request.exportRenderer?.getContentBounds,
    rendererPipeline: request.rendererPipeline,
    signal: request.signal,
    visibility: request.visibility,
    productSceneRequired: request.exportRenderer !== undefined,
    state: frameState,
  });
  const size = getToolcraftImageExportSize({
    frame: scenePlan.outputFrame,
    resolution,
    state: frameState,
  });
  const sizeValidation = validateToolcraftArtifactSize(size);
  if (!sizeValidation.ok) {
    throw new ToolcraftSceneExportError(sizeValidation);
  }

  const canvas = (request.canvasFactory ?? (() => document.createElement("canvas")))();
  const mediaType = format === "jpg" ? "image/jpeg" : "image/png";
  const extension: ToolcraftArtifactFileExtension =
    format === "jpg" ? ".jpg" : ".png";
  const includeBackground =
    mediaType === "image/jpeg" || isToolcraftRuntimeBackgroundEnabled(frameState);
  try {
    canvas.width = size.width;
    canvas.height = size.height;
    request.reportProgress(0.1);

    await renderToolcraftArtifactFrame({
      backgroundColor:
        getToolcraftRuntimeBackgroundColor(frameState) ?? "#000000",
      canvas,
      includeBackground,
      outputFrame: scenePlan.outputFrame,
      pixelRatio: size.pixelRatio,
      productFrame: scenePlan.productFrame,
      renderProductFrame: request.exportRenderer?.renderFrame ?? null,
      renderRuntimeScene: request.renderRuntimeScene,
      rendererPipeline: request.rendererPipeline,
      signal: request.signal,
      state: frameState,
    });
    request.reportProgress(0.75);
    request.signal.throwIfAborted();

    const blob = await encodeCanvas(canvas, mediaType);
    request.signal.throwIfAborted();
    request.reportProgress(0.9);
    request.signal.throwIfAborted();

    return {
      blob,
      extension,
      height: size.height,
      mediaType,
      width: size.width,
    };
  } finally {
    canvas.width = 1;
    canvas.height = 1;
  }
}

export async function exportToolcraftImageArtifact(
  request: ToolcraftImageArtifactExportRequest,
): Promise<ToolcraftImageArtifactExportResult> {
  const rendered = await renderToolcraftImageArtifactBlob(request);
  (request.downloadArtifact ?? downloadToolcraftArtifact)({
    blob: rendered.blob,
    extension: rendered.extension,
    rawBaseFileName:
      request.exportRenderer?.baseFileName ?? "toolcraft-export",
  });
  request.reportProgress(1);

  return {
    byteLength: rendered.blob.size,
    extension: rendered.extension,
    height: rendered.height,
    mediaType: rendered.mediaType,
    width: rendered.width,
  };
}

export async function copyToolcraftImageArtifact(
  request: ToolcraftImageArtifactCopyRequest,
): Promise<ToolcraftImageArtifactExportResult> {
  request.signal.throwIfAborted();
  const renderPromise = renderToolcraftImageArtifactBlob(request, "png");
  const blobPromise = renderPromise.then((rendered) => rendered.blob);
  const copyPromise = (request.copyArtifact ?? writeToolcraftPngToClipboard)(
    blobPromise,
  );
  await copyPromise;
  const rendered = await renderPromise;
  request.signal.throwIfAborted();
  request.reportProgress(1);

  return {
    byteLength: rendered.blob.size,
    extension: ".png",
    height: rendered.height,
    mediaType: "image/png",
    width: rendered.width,
  };
}
