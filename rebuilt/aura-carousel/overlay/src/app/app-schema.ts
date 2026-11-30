import { defineToolcraft, imageExportModule } from "@/toolcraft/runtime";

import appDefaults from "./app-defaults.json" with { type: "json" };
import { appIdentity } from "./app-identity";
import { dispersionCarouselControlSections } from "./dispersion-carousel/dispersion-carousel-schema-sections";
import { DISPERSION_CAROUSEL_DEFAULT_CANVAS_SIZE } from "./dispersion-carousel/dispersion-carousel-values";

export const appSchema = defineToolcraft({
  defaults: appDefaults,
  base: {
    canvas: {
      enabled: true,
      renderScale: true,
      size: {
        height: DISPERSION_CAROUSEL_DEFAULT_CANVAS_SIZE.height,
        unit: "px",
        width: DISPERSION_CAROUSEL_DEFAULT_CANVAS_SIZE.width,
      },
      sizing: { mode: "editable-output" },
      upload: false,
    },
    identity: appIdentity,
    panels: {
      controls: {
        sections: dispersionCarouselControlSections,
        title: "Aura Carousel",
      },
    },
    persistence: {
      additionalValueTargets: ["carousel.scroll"],
      storage: "localStorage",
    },
    settingsTransfer: {
      additionalValueTargets: ["carousel.scroll"],
      enabled: "auto",
      fileName: "aura-carousel-settings.json",
    },
    toolbar: {
      history: true,
      radar: true,
      theme: true,
      zoom: true,
    },
  },
  modules: [imageExportModule()],
});
