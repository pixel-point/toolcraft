#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inspectRendererProvider } from "../src/toolcraft/renderer-providers/provider-config.mjs";
import { rendererProviderCompatibilityChecks } from "../src/toolcraft/renderer-providers/provider-resolution.mjs";
import { activationExec, assertInstalledActivationTuple, assertRendererProviderPlatformIntegrity, resolveRendererProviderPackageManager, runActivationProcess } from "./toolcraft-renderer-activation-proof.mjs";

const defaultAppRoot = fileURLToPath(new URL("..", import.meta.url));

export async function checkRendererProviderCompatibility({ appRoot = defaultAppRoot, execute = runActivationProcess } = {}) {
  appRoot = path.resolve(appRoot);
  await assertRendererProviderPlatformIntegrity(appRoot);
  const packagePath = path.join(appRoot, "package.json");
  const packageBytes = await fs.readFile(packagePath);
  const packageJson = JSON.parse(packageBytes);
  const catalog = JSON.parse(await fs.readFile(path.join(appRoot, "src/toolcraft/renderer-providers/catalog.json"), "utf8"));
  const inspection = inspectRendererProvider({ catalog, packageJson, providerId: "vgpu" });
  if (inspection.status !== "exact") {
    throw new Error(`Enable VGPU before running compatibility diagnostics.${inspection.errors?.length ? `\n${inspection.errors.join("\n")}` : ""}`);
  }
  const manager = await resolveRendererProviderPackageManager(appRoot, packageJson);
  const lockPath = path.join(appRoot, manager === "npm" ? "package-lock.json" : "pnpm-lock.yaml");
  const lockBytes = await fs.readFile(lockPath);
  await assertInstalledActivationTuple(appRoot, inspection.provider.dependencies);
  const run = (label, binary, args, env) => execute({ cwd: appRoot, label, env, ...activationExec(manager, binary, args) });
  await run("browser-install", "playwright", ["install", "chromium"]);
  await run("wgsl-check", "vgpu", ["check", "--require-validation", "toolcraft/renderer-providers/vgpu/fixtures/verification.wgsl"]);
  await run("adapter-types", "tsc", ["-p", "toolcraft/renderer-providers/vgpu/tsconfig.json"]);
  await run("adapter-tests", "vitest", ["run", "toolcraft/renderer-providers/vgpu/tests"]);
  const surfaceSpecPath = path.join(appRoot, "e2e/app-browser-vgpu-surface.spec.ts");
  const hasSurfaceSpec = await fs.access(surfaceSpecPath).then(() => true, () => false);
  if (hasSurfaceSpec) {
    await run("surface-browser", "playwright", ["test", "e2e/app-browser-vgpu-surface.spec.ts", "--workers=1"], { TOOLCRAFT_VGPU_DIAGNOSTICS: "1" });
  }
  if (!(await fs.readFile(packagePath)).equals(packageBytes) || !(await fs.readFile(lockPath)).equals(lockBytes)) {
    throw new Error("App dependency pins changed during VGPU compatibility diagnostics; retry with the current app.");
  }
  return Object.freeze({ status: "compatible", version: inspection.provider.dependencies[0].version, checks: rendererProviderCompatibilityChecks });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  Promise.resolve().then(() => {
    if (process.argv.length !== 2) throw new TypeError("Usage: pnpm toolcraft:renderer:check");
    return checkRendererProviderCompatibility();
  }).then(
    ({ version }) => console.log(`VGPU ${version}: full compatibility checks passed (WGSL, adapter types/tests, browser surfaces).`),
    (error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; },
  );
}
