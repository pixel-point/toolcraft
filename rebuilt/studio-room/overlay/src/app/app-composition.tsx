import { getToolcraftFiniteArtboardRect, type ToolcraftCanvasSize } from "@/toolcraft/runtime";
import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { StudioRoomNativePreview } from "./studio-room-native-preview";

// The runtime mounts the product scene at this world rect in finite and Infinity
// mode alike; the section is the artboard, which the runtime centres on the origin.
export function getStudioRoomSceneBounds(size: ToolcraftCanvasSize) {
  return [getToolcraftFiniteArtboardRect(size)] as const;
}

export const appComposition = composeToolcraftApp(appSchema, {
  scene: {
    canvasContent: <StudioRoomNativePreview />,
    renderDefaultCanvasMedia: false,
    sceneBoundsProvider: ({ state }) => getStudioRoomSceneBounds(state.canvas.size),
  },
});
