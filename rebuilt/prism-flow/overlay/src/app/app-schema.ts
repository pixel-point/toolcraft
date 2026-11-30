import {
  defineToolcraft,
  imageExportModule,
  timelineModule,
} from "@/toolcraft/runtime";

import appDefaults from "./app-defaults.json" with { type: "json" };
import { appIdentity } from "./app-identity";
import { dispersionControlSections } from "./dispersion/dispersion-schema-sections";

export const appSchema = defineToolcraft({
  defaults: appDefaults,
  base: {
    canvas: {
      enabled: true,
      renderScale: true,
      size: { height: 1080, unit: "px", width: 1920 },
      sizing: { mode: "editable-output" },
      upload: false,
    },
    identity: appIdentity,
    panels: {
      controls: {
        sections: dispersionControlSections,
        title: "Prism Flow",
      },
    },
    settingsTransfer: {
      enabled: "auto",
      fileName: "prism-flow-settings.json",
    },
    toolbar: {
      history: true,
      radar: true,
      theme: true,
      zoom: true,
    },
  },
  modules: [
    timelineModule({ defaultDurationSeconds: 60, mode: "playback" }),
    imageExportModule(),
  ],
});
