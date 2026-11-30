import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { GLOBE_TARGETS } from "./globe-constants";
import { requestLogoIntroRun } from "./globe-logo-intro-controller";
import {
  GlobeCanvas,
  globeExportRenderer,
  globeSceneBoundsProvider,
} from "./globe-renderer";
import { globeRendererPipelineRegistration } from "./globe-renderer-pipeline";

export const appComposition = composeToolcraftApp(appSchema, {
  actions: {
    onPanelAction: ({ action }) => {
      if (action.value === GLOBE_TARGETS.logoIntroRun) {
        requestLogoIntroRun();
      }
    },
  },
  renderer: {
    pipelineRegistration: globeRendererPipelineRegistration,
  },
  scene: {
    canvasContent: <GlobeCanvas />,
    rasterFrameRenderer: globeExportRenderer,
    sceneBoundsProvider: globeSceneBoundsProvider,
  },
});
