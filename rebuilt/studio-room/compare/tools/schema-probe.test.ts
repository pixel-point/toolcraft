import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { appSchema } from "@/app/app-schema";
import { appComposition } from "@/app/app-composition";

it("dumps the resolved schema", () => {
  const schema = appSchema as unknown as Record<string, any>;
  const sections = (schema.panels.controls?.sections ?? []).map((section: any) => ({
    ...Object.fromEntries(Object.entries(section).filter(([key]) => key !== "controls")),
    controls: Object.fromEntries(
      Object.entries(section.controls).map(([id, control]: [string, any]) => [id, control]),
    ),
  }));
  const out = {
    identity: schema.identity,
    canvas: schema.canvas,
    toolbar: schema.toolbar,
    persistence: schema.persistence,
    settingsTransfer: schema.settingsTransfer,
    panels: { controlsTitle: schema.panels.controls?.title, layers: schema.panels.layers ?? null, timeline: schema.panels.timeline ?? null },
    export: schema.export ?? null,
    modulePlan: schema.modulePlan
      ? { modules: schema.modulePlan.modules.map((m: any) => m.id), capabilities: schema.modulePlan.capabilities.map((c: any) => c.capabilityId) }
      : null,
    assembly: { capabilities: schema.assembly.capabilities, commands: schema.assembly.commands, components: schema.assembly.components },
    mediaDefaultAssets: schema.media.defaultAssets.map((a: any) => ({ ...a, dataUrl: a.dataUrl ? `<${a.dataUrl.length} chars>` : undefined })),
    compositionKeys: Object.keys(appComposition as object).sort(),
    compositionFlags: {
      renderDefaultCanvasMedia: (appComposition as any).renderDefaultCanvasMedia,
      hasSceneBoundsProvider: typeof (appComposition as any).sceneBoundsProvider === "function",
      hasExportRenderer: (appComposition as any).exportRenderer !== undefined,
      hasOnPanelAction: (appComposition as any).onPanelAction !== undefined,
      hasPipelineRegistration: (appComposition as any).rendererPipelineRegistration !== undefined,
      modelPresentation: (appComposition as any).modelPresentation ?? null,
      sceneBoundsAt1920x1080: (appComposition as any).sceneBoundsProvider?.({ state: { canvas: { size: { width: 1920, height: 1080, unit: "px" } } } }) ?? null,
    },
    sections,
  };
  writeFileSync(process.env.PROBE_OUT!, JSON.stringify(out, null, 2));
});
