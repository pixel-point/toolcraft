import type { ToolcraftBrowserProof } from "./acceptance/types";

type HeroBrowserProofFile = `e2e/${string}.spec.ts`;

/**
 * The spec file that registers each acceptance row's browser scenario.
 * Keys are acceptance row ids; the scenario title stays on the row itself.
 */
const heroBrowserProofFiles: Readonly<Record<string, HeroBrowserProofFile>> = {
  // e2e/app-persistence.spec.ts
  "persistence.reload": "e2e/app-persistence.spec.ts",
  // e2e/product-background-preview.spec.ts
  "background.enabled": "e2e/product-background-preview.spec.ts",
  "background.color": "e2e/product-background-preview.spec.ts",
  // e2e/product-canvas-preview.spec.ts
  "canvas.infinity": "e2e/product-canvas-preview.spec.ts",
  // e2e/product-cards-preview.spec.ts
  "cards.gap": "e2e/product-cards-preview.spec.ts",
  "cards.height": "e2e/product-cards-preview.spec.ts",
  "cards.safetyWidth": "e2e/product-cards-preview.spec.ts",
  "cards.roll": "e2e/product-cards-preview.spec.ts",
  "sphere.rowGap": "e2e/product-cards-preview.spec.ts",
  "sphere.width": "e2e/product-cards-preview.spec.ts",
  "sphere.height": "e2e/product-cards-preview.spec.ts",
  "sphere.depth": "e2e/product-cards-preview.spec.ts",
  "sphere.bendX": "e2e/product-cards-preview.spec.ts",
  "sphere.bendY": "e2e/product-cards-preview.spec.ts",
  // e2e/product-effects-preview.spec.ts
  "edgeZone.width": "e2e/product-effects-preview.spec.ts",
  "edgeZone.curve": "e2e/product-effects-preview.spec.ts",
  "edgeZone.fade": "e2e/product-effects-preview.spec.ts",
  "edgeZone.turbulence": "e2e/product-effects-preview.spec.ts",
  "edgeZone.turbulenceScale": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warp": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpStyle": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpOffset": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpWaveEnabled": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpWaveKind": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpWave": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpWaveLength": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpWaveBlur": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpFace": "e2e/product-effects-preview.spec.ts",
  "edgeZone.warpSharpness": "e2e/product-effects-preview.spec.ts",
  "dispersion.amount": "e2e/product-effects-preview.spec.ts",
  "dispersion.count": "e2e/product-effects-preview.spec.ts",
  "dispersion.spectrum": "e2e/product-effects-preview.spec.ts",
  "dispersion.hue": "e2e/product-effects-preview.spec.ts",
  "dispersion.blur": "e2e/product-effects-preview.spec.ts",
  "dispersion.aura": "e2e/product-effects-preview.spec.ts",
  "auraGate.offset": "e2e/product-effects-preview.spec.ts",
  "auraGate.width": "e2e/product-effects-preview.spec.ts",
  "auraGate.glow": "e2e/product-effects-preview.spec.ts",
  "auraGate.refraction": "e2e/product-effects-preview.spec.ts",
  // e2e/product-gallery-effect.spec.ts
  "dispersion.velocity": "e2e/product-gallery-effect.spec.ts",
  // e2e/product-gallery-pan.spec.ts
  "sphere.autoScroll.enabled": "e2e/product-gallery-pan.spec.ts",
  "sphere.autoScroll.interval": "e2e/product-gallery-pan.spec.ts",
  "sphere.autoScroll.duration": "e2e/product-gallery-pan.spec.ts",
  "sphere.pan": "e2e/product-gallery-pan.spec.ts",
  "sphere.pan.handle": "e2e/product-gallery-pan.spec.ts",
  // e2e/product-gallery-row-activation.spec.ts
  "sphere.rowImages.4.activation": "e2e/product-gallery-row-activation.spec.ts",
  // e2e/product-header.spec.ts
  "hero.reference-header": "e2e/product-header.spec.ts",
  // e2e/product-hero-native-crt.spec.ts
  "effects.crt.enabled": "e2e/product-hero-native-crt.spec.ts",
  "effects.crt.scanlines": "e2e/product-hero-native-crt.spec.ts",
  "effects.crt.pitch": "e2e/product-hero-native-crt.spec.ts",
  "effects.crt.chroma": "e2e/product-hero-native-crt.spec.ts",
  "effects.crt.flicker": "e2e/product-hero-native-crt.spec.ts",
  // e2e/product-hero-native-gallery-geometry.spec.ts
  "cards.radius": "e2e/product-hero-native-gallery-geometry.spec.ts",
  "gallery.position.v2": "e2e/product-hero-native-gallery-geometry.spec.ts",
  // e2e/product-hero-native-gallery-mode.spec.ts
  "gallery.type": "e2e/product-hero-native-gallery-mode.spec.ts",
  // e2e/product-hero-native-heading-position.spec.ts
  "heading.position": "e2e/product-hero-native-heading-position.spec.ts",
  // e2e/product-hero-native-pattern.spec.ts
  "background.pattern.enabled": "e2e/product-hero-native-pattern.spec.ts",
  "background.pattern.colorOpacity": "e2e/product-hero-native-pattern.spec.ts",
  "background.pattern.squareSize": "e2e/product-hero-native-pattern.spec.ts",
  // e2e/product-hero-native-rows-media.spec.ts
  "gallery.images": "e2e/product-hero-native-rows-media.spec.ts",
  // e2e/product-hero-native-shadows.spec.ts
  "heading.badgeShadow.enabled": "e2e/product-hero-native-shadows.spec.ts",
  "heading.badgeShadow.offset": "e2e/product-hero-native-shadows.spec.ts",
  "heading.badgeShadow.blur": "e2e/product-hero-native-shadows.spec.ts",
  "heading.badgeShadow.spread": "e2e/product-hero-native-shadows.spec.ts",
  "heading.badgeShadow.colorOpacity": "e2e/product-hero-native-shadows.spec.ts",
  "heading.subtitle.shadow.enabled": "e2e/product-hero-native-shadows.spec.ts",
  "heading.subtitle.shadow.offset": "e2e/product-hero-native-shadows.spec.ts",
  "heading.subtitle.shadow.blur": "e2e/product-hero-native-shadows.spec.ts",
  "heading.subtitle.shadow.spread": "e2e/product-hero-native-shadows.spec.ts",
  "heading.subtitle.shadow.colorOpacity": "e2e/product-hero-native-shadows.spec.ts",
  // e2e/product-hero-native-sphere-media.spec.ts
  "sphere.rowImages.0": "e2e/product-hero-native-sphere-media.spec.ts",
  "sphere.rowImages.1": "e2e/product-hero-native-sphere-media.spec.ts",
  "sphere.rowImages.2": "e2e/product-hero-native-sphere-media.spec.ts",
  "sphere.rowImages.3": "e2e/product-hero-native-sphere-media.spec.ts",
  "sphere.rowImages.4": "e2e/product-hero-native-sphere-media.spec.ts",
  "sphere.rowImages.5": "e2e/product-hero-native-sphere-media.spec.ts",
  // e2e/product-hero-native-sphere-rows.spec.ts
  "sphere.rows": "e2e/product-hero-native-sphere-rows.spec.ts",
  // e2e/product-hero-native-typography.spec.ts
  "heading.recraftSize": "e2e/product-hero-native-typography.spec.ts",
  "heading.stylesSize": "e2e/product-hero-native-typography.spec.ts",
  "heading.color": "e2e/product-hero-native-typography.spec.ts",
  "heading.lineGap": "e2e/product-hero-native-typography.spec.ts",
  "heading.badgeVisible": "e2e/product-hero-native-typography.spec.ts",
  "heading.badgeScale": "e2e/product-hero-native-typography.spec.ts",
  "heading.badgeGap": "e2e/product-hero-native-typography.spec.ts",
  "heading.subtitle.fontSize": "e2e/product-hero-native-typography.spec.ts",
  "heading.subtitle.gap": "e2e/product-hero-native-typography.spec.ts",
  // e2e/product-hero-visual-effects.spec.ts
  "heading.badgeColor": "e2e/product-hero-visual-effects.spec.ts",
  "heading.shadow.enabled": "e2e/product-hero-visual-effects.spec.ts",
  "heading.shadow.offset": "e2e/product-hero-visual-effects.spec.ts",
  "heading.shadow.blur": "e2e/product-hero-visual-effects.spec.ts",
  "heading.shadow.spread": "e2e/product-hero-visual-effects.spec.ts",
  "heading.shadow.colorOpacity": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.text": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.fontSize": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.horizontalPadding": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.verticalPadding": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.textColor": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.backgroundColor": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.gap": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.shadow.enabled": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.shadow.offset": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.shadow.blur": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.shadow.spread": "e2e/product-hero-visual-effects.spec.ts",
  "heading.cta.shadow.colorOpacity": "e2e/product-hero-visual-effects.spec.ts",
  // e2e/product-motion-crt-fade.spec.ts
  "effects.crt.fade": "e2e/product-motion-crt-fade.spec.ts",
  // e2e/product-motion-effects-alive.spec.ts
  "effects.grain.enabled": "e2e/product-motion-effects-alive.spec.ts",
  "effects.grain.amount": "e2e/product-motion-effects-alive.spec.ts",
  "effects.grain.size": "e2e/product-motion-effects-alive.spec.ts",
  // e2e/product-scene-preview.spec.ts
  "scene.perspective": "e2e/product-scene-preview.spec.ts",
  // e2e/product-website-settings.spec.ts
  "website.settings": "e2e/product-website-settings.spec.ts",
};

/** Exact browser descriptor for one Hero acceptance row. */
export function heroBrowserProof(
  acceptanceId: string,
  testName: string,
  budget: "extended-io" | "standard" = "standard",
): Exclude<ToolcraftBrowserProof, false> {
  const file = heroBrowserProofFiles[acceptanceId];
  if (!file) {
    throw new Error(`Missing Hero browser proof file for ${acceptanceId}.`);
  }
  return { budget, file, testName };
}
