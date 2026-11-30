import { getToolcraftFiniteArtboardRect } from "@/toolcraft/runtime";
import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { dispersionExportRenderer } from "./dispersion/dispersion-export";
import { dispersionRendererPipelineRegistration } from "./dispersion/dispersion-pipeline";
import { DispersionRenderer } from "./dispersion/dispersion-renderer";
import { DispersionInfiniteViewport } from "./dispersion/dispersion-infinite-viewport";
import {
  dispersionTargets,
  readDispersionSettings,
} from "./dispersion/dispersion-values";

export const appComposition = composeToolcraftApp(appSchema, {
  renderer: {
    pipelineRegistration: dispersionRendererPipelineRegistration,
  },
  scene: {
    canvasContent: <DispersionRenderer />,
    infiniteCanvasContent: <DispersionInfiniteViewport />,
    rasterFrameRenderer: dispersionExportRenderer,
    renderDefaultCanvasMedia: false,
    sceneBoundsProvider: ({ state }) => {
      if (state.canvas.mode === "finite") {
        // The runtime resolves the product scene from this provider in both
        // modes. The bounded dispersion frame is the editable artboard itself.
        return [getToolcraftFiniteArtboardRect(state.canvas.size)];
      }
      const settings = readDispersionSettings(state);
      const isCircle =
        state.values[dispersionTargets.shape] === "circle" ||
        settings.shape === "circle";
      return [
        {
          height: 1080,
          width: isCircle ? 1080 : 1920,
          x: isCircle ? -540 : -960,
          y: -540,
        },
      ];
    },
  },
});
