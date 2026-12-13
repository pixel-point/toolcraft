import { toolcraftArtifactActions } from "../../../composition/artifact-action-catalog";
import { ToolcraftArtifactExportError } from "../../../export/export-error";
import { copyToolcraftImageArtifact } from "../../../export/image-artifact-export";
import { createSharedArtifactRequest } from "../../../export/shared-artifact-request";
import {
  isToolcraftRuntimeClipboardAction,
  TOOLCRAFT_COPY_PNG_ACTION_VALUE,
  TOOLCRAFT_COPY_SVG_ACTION_VALUE,
} from "../../../export/still-export-actions";
import { copyToolcraftSvgArtifact } from "../../../export/svg-artifact-export";
import { isToolcraftArtifactExportActionRole } from "../../../schema/artifact-export-actions";
import type { ToolcraftExportActionRequest } from "../../../export/export-action-request";
export type { ToolcraftControlsSceneExport, ToolcraftExportActionRequest } from "../../../export/export-action-request";

export function runToolcraftExportAction(request: ToolcraftExportActionRequest): PromiseLike<unknown> | null {
  if (isToolcraftRuntimeClipboardAction(request.action)) {
    if (request.action.value === TOOLCRAFT_COPY_PNG_ACTION_VALUE) {
      return copyToolcraftImageArtifact(createSharedArtifactRequest(request));
    }
    if (request.action.value === TOOLCRAFT_COPY_SVG_ACTION_VALUE) {
      const svgExportRenderer = request.sceneExport.svgExportRenderer;
      if (!svgExportRenderer) {
        throw new ToolcraftArtifactExportError({
          code: "svg-render-failed",
          message: "SVG export requires svgExportRenderer.",
        });
      }
      return copyToolcraftSvgArtifact({
        boundsProvider: request.sceneExport.boundsProvider,
        rendererPipeline: request.rendererPipeline,
        reportProgress: request.reportProgress,
        signal: request.signal,
        state: request.state,
        svgExportRenderer,
        visibility: request.sceneExport.visibility,
      });
    }
  }
  const role = request.action.role;
  return isToolcraftArtifactExportActionRole(role) ? toolcraftArtifactActions[role].run(request) : null;
}
