import { createRoot } from "react-dom/client";
import "@/styles.css";
import { defineToolcraft, timelineModule } from "@/toolcraft/runtime";
import { TimelinePanel, ToolcraftRoot } from "@/toolcraft/runtime/react";

const params = new URLSearchParams(location.search);
const duration = Number(params.get("duration") ?? 8);
const schema = defineToolcraft({
  base: {
    canvas: { enabled: true },
    identity: { id: "embedded-timeline", title: "Embedded timeline" },
    panels: {},
  },
  modules: [timelineModule({ mode: "keyframes", defaultDurationSeconds: duration })],
});

const keyframeGroups = Array.from({ length: Number(params.get("rows")) }, (_, index) => {
  const controlId = `track-${index}`;
  const label = `Track ${index + 1}`;
  return {
    controlId,
    label,
    keyframes: [
      {
        controlId,
        controlLabel: label,
        id: `${controlId}::0`,
        timeSeconds: 0,
        value: 0,
        valueLabel: "0",
      },
    ],
  };
});

createRoot(document.getElementById("root")!).render(
  <ToolcraftRoot
    schema={schema}
    persistenceAuthority="external"
    initialState={{ timeline: { expanded: true, isPlaying: false, keyframeGroups } }}
  >
    <TimelinePanel framed={false} />
  </ToolcraftRoot>,
);
