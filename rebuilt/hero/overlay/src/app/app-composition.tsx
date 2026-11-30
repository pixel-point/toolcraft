import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { handleHeroPanelAction } from "./hero-panel-actions";
import { HeroNativePreview } from "./hero-native-preview";
import { getHeroPreviewSceneBounds } from "./hero-preview-protocol";

export const appComposition = composeToolcraftApp(appSchema, {
  actions: { onPanelAction: handleHeroPanelAction },
  scene: {
    canvasContent: <HeroNativePreview />,
    renderDefaultCanvasMedia: false,
    sceneBoundsProvider: ({ state }) => [getHeroPreviewSceneBounds(state.canvas.size)],
  },
});
