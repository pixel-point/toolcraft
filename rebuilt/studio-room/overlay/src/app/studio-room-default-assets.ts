import type { ToolcraftDefaultMediaAssetSchema } from '@/toolcraft/runtime';

import defaultImages from './studio-room-default-assets.data.json' with { type: 'json' };
import { studioRoomTargets } from './studio-room-values';

// Pixel dimensions [width, height] of the 24 bundled WebPs, in file order.
// The runtime requires a prepared default image to declare its source pixels;
// studio-room-default-assets.test.ts proves this table against the bytes.
export const studioRoomDefaultAssetSourceSizes: readonly (readonly [number, number])[] = [
  [796, 1024], [796, 1024], [796, 1024], [796, 1024], [796, 1024], [796, 1024],
  [796, 1024], [796, 1024], [796, 1024], [796, 1024], [796, 1024], [796, 1024],
  [796, 1024], [796, 1024], [1024, 755], [1024, 1024], [781, 1024], [781, 1024],
  [796, 1024], [796, 1024], [1024, 796], [585, 1024], [1024, 1024], [1024, 1024],
];

export const studioRoomDefaultAssets: readonly ToolcraftDefaultMediaAssetSchema[] =
  defaultImages.map(({ dataUrl, fileName }, index) => {
    const sourceSize = studioRoomDefaultAssetSourceSizes[index];
    if (!sourceSize) throw new Error(`Missing source size for ${fileName}.`);
    return {
      assetKind: 'image',
      dataUrl,
      fileName,
      id: `default-${fileName.replace(/\.webp$/, '')}`,
      ingressPolicy: 'prepared-source',
      mimeType: 'image/webp',
      position: { x: 0, y: 0 },
      sourceSize: { height: sourceSize[1], unit: 'px', width: sourceSize[0] },
      sourceTarget: studioRoomTargets.tilesImages,
    };
  });
