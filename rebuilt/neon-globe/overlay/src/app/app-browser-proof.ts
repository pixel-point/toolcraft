import type { ToolcraftBrowserProof } from "./acceptance/types";

type GlobeBrowserProof = Exclude<ToolcraftBrowserProof, false>;

export type GlobeBrowserSpec =
  | "background"
  | "defaults"
  | "export"
  | "globe"
  | "logo-scale"
  | "persistence"
  | "runtime";

/**
 * Exact browser descriptor for one product scenario in
 * `e2e/product-landing-globe-<spec>.spec.ts`. `extended-io` is reserved for
 * rows with export, persistence, or media I/O evidence.
 */
export function globeBrowserProof(
  spec: GlobeBrowserSpec,
  testName: string,
  budget: GlobeBrowserProof["budget"] = "standard",
): GlobeBrowserProof {
  return {
    budget,
    file: `e2e/product-landing-globe-${spec}.spec.ts`,
    testName,
  };
}
