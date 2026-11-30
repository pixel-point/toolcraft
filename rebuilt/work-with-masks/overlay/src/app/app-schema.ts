import { defineToolcraft, timelineModule } from "@/toolcraft/runtime";

import appDefaults from "./app-defaults.json" with { type: "json" };
import { appIdentity } from "./app-identity";
import { backgroundSection } from "./domain/background";
import { cameraSection } from "./domain/camera";
import { hazeSection } from "./domain/haze";
import { lightSection } from "./domain/light";
import { masksSection } from "./domain/masks";
import { materialSection } from "./domain/material";
import { FLOW_DURATION_SECONDS, flowSection } from "./domain/flow";
import { postSection } from "./domain/post";
import { presetsSection } from "./domain/presets";
import { ribSection } from "./domain/rib";
import { skySection } from "./domain/sky";
import { structureSection } from "./domain/structure";
import { wavePlacementSection } from "./domain/wave-placement";
import { heroPreviewControlSections } from "./hero-preview-controls";

export const appSchema = defineToolcraft({
  defaults: appDefaults,
  base: {
    canvas: {
      enabled: true,
      renderScale: { step: 0.25 },
      size: { height: 1200, unit: "px", width: 2400 },
      sizing: {
        mode: "editable-output",
      },
      // The hero has no source-material workflow. The latest runtime ties
      // canvas upload to the media-source module and a proven fileDrop control,
      // so the upload default inherited from the old starter is not carried.
      upload: false,
    },
    identity: appIdentity,
    panels: {
      controls: {
        sections: [
          ...heroPreviewControlSections,
          wavePlacementSection,
          presetsSection,
          backgroundSection,
          structureSection,
          ribSection,
          cameraSection,
          lightSection,
          skySection,
          materialSection,
          postSection,
          hazeSection,
          flowSection,
          masksSection,
        ],
        title: "Controls",
      },
    },
    toolbar: {
      history: true,
      radar: true,
      theme: true,
      zoom: true,
    },
  },
  modules: [timelineModule({ defaultDurationSeconds: FLOW_DURATION_SECONDS, mode: "playback" })],
});
