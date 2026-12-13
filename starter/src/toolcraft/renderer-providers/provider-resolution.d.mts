import type { RendererProviderApprovedRelease, RendererProviderDefinition, RendererProviderPackageJson } from "./provider-config.mjs";
export const rendererProviderActivationChecks: readonly ["adapter-types"];
export const rendererProviderLegacyCompatibilityChecks: readonly ["wgsl-check", "adapter-types", "adapter-tests", "surface-browser"];
export const rendererProviderCompatibilityChecks: readonly ["wgsl-check", "adapter-types", "adapter-tests", "surface-browser"];
export const rendererProviderDependencyNames: readonly ["vgpu", "@vgpu/wgsl"];
export type RendererProviderLegacyResolution = Readonly<{
  schemaVersion: 1;
  resolvedAt: string;
  compatibilitySourceHash: string;
  dependencies: RendererProviderApprovedRelease["dependencies"];
  checks: typeof rendererProviderLegacyCompatibilityChecks;
}>;
export type RendererProviderTypeCheckedResolution = Readonly<{
  schemaVersion: 2;
  resolvedAt: string;
  activationSourceHash: string;
  dependencies: RendererProviderApprovedRelease["dependencies"];
  checks: typeof rendererProviderActivationChecks;
}>;
export type RendererProviderResolution = RendererProviderLegacyResolution | RendererProviderTypeCheckedResolution;
export function parseRendererProviderResolution(value: unknown): RendererProviderResolution;
export function parseVersionlessRendererProvider(value: unknown): RendererProviderDefinition;
export function resolveRendererProviderDefinition(provider: RendererProviderDefinition, packageJson: RendererProviderPackageJson): RendererProviderDefinition;
