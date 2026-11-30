import { getToolcraftFiniteArtboardRect } from "@/toolcraft/runtime";
import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { applyHeroPreset, getHeroPresetIdForAction } from "./domain/presets";
import { HeroWebsitePreview } from "./hero-website-preview";
import { heroRendererPipelineRegistration } from "./renderer/hero-pipeline";

export const appComposition = composeToolcraftApp(appSchema, {
  actions: {
    onPanelAction: ({ action, dispatch }) => {
      const presetId = getHeroPresetIdForAction(action.value);
      if (presetId) applyHeroPreset(dispatch, presetId);
    },
  },
  renderer: {
    pipelineRegistration: heroRendererPipelineRegistration,
  },
  scene: {
    canvasContent: <HeroWebsitePreview />,
    sceneBoundsProvider: ({ state }) => [getToolcraftFiniteArtboardRect(state.canvas.size)],
  },
});
