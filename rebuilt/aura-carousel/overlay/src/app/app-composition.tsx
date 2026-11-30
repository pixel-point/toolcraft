import { getToolcraftFiniteArtboardRect } from "@/toolcraft/runtime";
import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { dispersionCarouselExportRenderer } from "./dispersion-carousel/dispersion-carousel-export";
import { dispersionCarouselRendererPipelineRegistration } from "./dispersion-carousel/dispersion-carousel-pipeline";
import { DispersionCarouselRenderer } from "./dispersion-carousel/dispersion-carousel-renderer";

export const appComposition = composeToolcraftApp(appSchema, {
  renderer: {
    pipelineRegistration: dispersionCarouselRendererPipelineRegistration,
  },
  scene: {
    canvasContent: <DispersionCarouselRenderer />,
    rasterFrameRenderer: dispersionCarouselExportRenderer,
    renderDefaultCanvasMedia: false,
    // The carousel is the editable canvas itself: its viewport, edge zones and
    // crop follow the artboard, so the artboard is its one frame in both modes.
    sceneBoundsProvider: ({ state }) => [
      getToolcraftFiniteArtboardRect(state.canvas.size),
    ],
  },
});
