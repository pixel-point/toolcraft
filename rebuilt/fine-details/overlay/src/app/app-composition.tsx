import { getToolcraftFiniteArtboardRect } from "@/toolcraft/runtime";
import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { handleFineDetailsPanelAction } from "./fine-details-panel-actions";
import { FineDetailsNativePreview } from "./fine-details-native-preview";

export const appComposition = composeToolcraftApp(appSchema, {
  actions: { onPanelAction: handleFineDetailsPanelAction },
  scene: {
    canvasContent: <FineDetailsNativePreview />,
    renderDefaultCanvasMedia: false,
    // The section always fills the artboard. World space is centred on the
    // artboard, so the product rect is the centred artboard rect in both the
    // finite and the Infinity mode.
    sceneBoundsProvider: ({ state }) => [
      getToolcraftFiniteArtboardRect(state.canvas.size),
    ],
  },
});
