import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { appSchema } from './app-schema';
import { studioRoomDefaultAssetSourceSizes } from './studio-room-default-assets';
import { studioRoomTargets } from './studio-room-values';

describe('Studio Room attached defaults', () => {
  it('attaches all 24 original WebPs to the Tile Images uploader', () => {
    const assets = appSchema.media.defaultAssets;
    expect(assets).toHaveLength(24);
    expect(new Set(assets.map(asset => asset.id)).size).toBe(24);
    assets.forEach((asset, index) => {
      expect(asset).toMatchObject({
        assetKind: 'image',
        fileName: `studio-room-${String(index + 1).padStart(2, '0')}.webp`,
        mimeType: 'image/webp',
        sourceTarget: studioRoomTargets.tilesImages,
      });
      expect('dataUrl' in asset && asset.dataUrl).toMatch(/^data:image\/webp;base64,/);
    });
  });

  it('declares the real pixel size of every bundled WebP', () => {
    const assets = appSchema.media.defaultAssets;
    expect(studioRoomDefaultAssetSourceSizes).toHaveLength(assets.length);
    assets.forEach((asset, index) => {
      if (!('dataUrl' in asset) || !('sourceSize' in asset)) throw new Error('Expected an image asset.');
      const bytes = Buffer.from(asset.dataUrl.split(',')[1] ?? '', 'base64');
      // Lossy WebP: the frame header stores 14-bit width and height at bytes 26 and 28.
      expect(bytes.toString('ascii', 12, 16)).toBe('VP8 ');
      const width = bytes.readUInt16LE(26) & 0x3fff;
      const height = bytes.readUInt16LE(28) & 0x3fff;
      expect(asset.sourceSize).toEqual({ height, unit: 'px', width });
      expect(studioRoomDefaultAssetSourceSizes[index]).toEqual([width, height]);
      expect(asset).toMatchObject({ ingressPolicy: 'prepared-source', position: { x: 0, y: 0 } });
    });
  });

  it('paints every room grid behind the image tiles and keeps the back wall above', () => {
    const css = readFileSync(new URL('../section/components/pages/home/pre-footer-room.module.css', import.meta.url), 'utf8');
    const zIndex = (className: string) => Number(css.match(new RegExp(`\\.${className}\\s*\\{[^}]*z-index:\\s*(-?\\d+)`))?.[1]);
    for (const layer of ['fineGrid', 'grid', 'trail']) {
      expect(zIndex(layer)).toBeLessThan(zIndex('tiles'));
    }
    expect(zIndex('tiles')).toBeLessThan(zIndex('backWall'));
  });
});
