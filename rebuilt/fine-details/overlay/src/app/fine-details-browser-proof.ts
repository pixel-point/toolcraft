import type { ToolcraftBrowserProof } from "./acceptance/types";

// Browser scenario name -> Playwright spec file.
//
// The toolkit generation this app was written against resolved a scenario
// name through scripts/gallery-feature-catalog.json. The current acceptance
// contract (docs/toolcraft/acceptance-testing.md) needs the exact descriptor
// { file, testName, budget } on every row, so the same mapping now lives here,
// in product code, for exactly the scenarios the acceptance rows name.
const fineDetailsBrowserProofFiles: Readonly<
  Record<string, `e2e/${string}.spec.ts`>
> = {
  "browser: app restores exact canvas, values, and panel workspace slices after reload":
    "e2e/app-persistence.spec.ts",
  "browser: Background color updates the real Fine Details section":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: Grid opacity changes the real Fine Details texture strength":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: Grid size changes the real Fine Details texture scale":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.lowerRight.bodyFontSize changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.lowerRight.bottom changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.lowerRight.gap changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.lowerRight.headingFontSize changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.lowerRight.right changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.upperLeft.fontSize changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.upperLeft.left changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: typography.upperLeft.top changes the embedded Fine Details output":
    "e2e/product-fine-details-appearance.spec.ts",
  "browser: carousel.border.colorOpacity changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-detail.spec.ts",
  "browser: carousel.shadow.colorOpacity changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-detail.spec.ts",
  "browser: carousel.shadow.offset changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-detail.spec.ts",
  "browser: carousel.speed changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-detail.spec.ts",
  "browser: carousel.border.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.border.width changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.count changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.gap changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.radius changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.shadow.blur changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.shadow.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.shadow.spread changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: carousel.textGap changes the embedded Fine Details output":
    "e2e/product-fine-details-carousel-style.spec.ts",
  "browser: loading.baseTone changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-style.spec.ts",
  "browser: loading.border.colorOpacity changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-style.spec.ts",
  "browser: loading.border.width changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-style.spec.ts",
  "browser: loading.cell changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-style.spec.ts",
  "browser: loading.contrast changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-style.spec.ts",
  "browser: loading.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-style.spec.ts",
  "browser: loading.angle changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.desync changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.distort changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.glare changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.passTime changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.pause changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.softness changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.stagger changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: loading.waveWidth changes the embedded Fine Details output":
    "e2e/product-fine-details-loading-wave.spec.ts",
  "browser: Canvas height resizes the real Fine Details section":
    "e2e/product-fine-details-preview.spec.ts",
  "browser: Reset restores native Fine Details defaults without publication":
    "e2e/product-fine-details-preview.spec.ts",
  "browser: infinity mode restores the exact finite Fine Details size":
    "e2e/product-fine-details-preview.spec.ts",
  "browser: loading state shows two placeholder cards":
    "e2e/product-fine-details-preview.spec.ts",
  "browser: visitor drags and resets the Fine Details prompt":
    "e2e/product-fine-details-prompt-drag.spec.ts",
  "browser: Prompt Flight Run replays current settings and Reset cancels transient motion":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt flies between modes with stationary breadcrumbs and a corner landing":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.bounce changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.flightTime changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.ghostFalloff changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.ghostOpacity changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.ghostSpacing changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.ghosts changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.offset.x changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.offset.y changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.startDelay changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.vanishStagger changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.flight.vanishTime changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-flight.spec.ts",
  "browser: prompt.position changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-style.spec.ts",
  "browser: prompt.shadow.blur changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-style.spec.ts",
  "browser: prompt.shadow.colorOpacity changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-style.spec.ts",
  "browser: prompt.shadow.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-style.spec.ts",
  "browser: prompt.shadow.offset changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-style.spec.ts",
  "browser: prompt.shadow.spread changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-style.spec.ts",
  "browser: prompt.typing.deleteSpeed changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-timing.spec.ts",
  "browser: prompt.typing.deleteStyle changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-timing.spec.ts",
  "browser: prompt.typing.gap changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-timing.spec.ts",
  "browser: prompt.typing.hold changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-timing.spec.ts",
  "browser: prompt.typing.humanize changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-timing.spec.ts",
  "browser: prompt.typing.typeSpeed changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-timing.spec.ts",
  "browser: prompt.typing.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-typing.spec.ts",
  "browser: prompt.typing.phrases changes the embedded Fine Details output":
    "e2e/product-fine-details-prompt-typing.spec.ts",
  "browser: trail images preserve upload order, aspect and transforms":
    "e2e/product-fine-details-trail-media.spec.ts",
  "browser: trail.fadeIn changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.fadeOut changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.lifetime changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.resumeDelay changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.resumeRamp changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.smoothness changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.spacing changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.tilt changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-motion.spec.ts",
  "browser: trail.border.color changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.border.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.border.width changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.cardRadius changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.cardSize changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.length changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.shadow.blur changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.shadow.colorOpacity changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.shadow.enabled changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.shadow.offset changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.shadow.spread changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
  "browser: trail.sizeFalloff changes the embedded Fine Details output":
    "e2e/product-fine-details-trail-style.spec.ts",
};

// Rows whose evidence is semantic I/O (media lifecycle, persistence) may use
// the protected 120 second budget; every other scenario keeps the standard one.
const fineDetailsExtendedIoBrowserProofs: ReadonlySet<string> = new Set([
  "browser: app restores exact canvas, values, and panel workspace slices after reload",
  "browser: trail images preserve upload order, aspect and transforms",
]);

export function fineDetailsBrowserProof(
  testName: string,
): Exclude<ToolcraftBrowserProof, false> {
  const file = fineDetailsBrowserProofFiles[testName];

  if (file === undefined) {
    throw new Error(
      `Fine Details has no browser spec registered for "${testName}".`,
    );
  }

  return {
    budget: fineDetailsExtendedIoBrowserProofs.has(testName)
      ? "extended-io"
      : "standard",
    file,
    testName,
  };
}
