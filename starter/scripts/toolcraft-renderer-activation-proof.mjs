import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function assertRendererProviderPlatformIntegrity(appRoot) {
  const integrityScript = path.join(appRoot, "scripts/check-toolcraft-integrity.mjs");
  try {
    await fs.access(integrityScript);
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw error;
  }
  await execFileAsync(process.execPath, [integrityScript, "--platform-only"], { cwd: appRoot });
}

export async function resolveRendererProviderPackageManager(appRoot, packageJson) {
  const hasLock = (name) => fs.access(path.join(appRoot, name)).then(() => true, (error) => {
    if (error.code === "ENOENT") return false;
    throw error;
  });
  const [pnpmLock, npmLock] = await Promise.all([hasLock("pnpm-lock.yaml"), hasLock("package-lock.json")]);
  if (pnpmLock && npmLock) throw new Error("Multiple package-manager lockfiles found. Keep the app's authoritative lockfile and retry VGPU activation.");
  if (pnpmLock) return "pnpm";
  if (npmLock) return "npm";
  const declared = packageJson.packageManager?.split("@", 1)[0];
  if (declared === "pnpm" || declared === "npm") return declared;
  return process.env.npm_config_user_agent?.startsWith("pnpm/") ? "pnpm" : "npm";
}

const adapterSourceRoots = [
  "src/toolcraft/integrations/vgpu", "src/toolcraft/renderer-providers",
];
const activationSourceFiles = [
  "scripts/toolcraft-renderer-activation.mjs", "scripts/toolcraft-renderer-activation-proof.mjs",
  "scripts/toolcraft-renderer-provider.mjs", "scripts/renderer-provider-registry-client.mjs",
  "scripts/toolcraft-renderer-vite-plugins.mjs",
  "toolcraft/renderer-providers/vgpu/tsconfig.json",
  "toolcraft/renderer-providers/vgpu/tests/public-entry.typecheck.ts",
];
// Immutable v1 recipe: do not derive historical inputs from current inventories.
const legacySourceRoots = Object.freeze([
  "src/toolcraft/integrations/vgpu", "src/toolcraft/renderer-providers",
  "toolcraft/renderer-providers/vgpu",
]);
const legacySourceFiles = Object.freeze([
  "scripts/toolcraft-renderer-activation.mjs", "scripts/toolcraft-renderer-activation-proof.mjs",
  "scripts/toolcraft-renderer-provider.mjs", "scripts/renderer-provider-registry-client.mjs",
  "scripts/toolcraft-renderer-vite-plugins.mjs",
  "e2e/app-browser-vgpu-surface.spec.ts", "e2e/browser-vgpu-surface-fixture.ts",
  "e2e/browser-vgpu-surface-fixture.html", "e2e/renderer-provider-runtime-evidence.ts",
]);

async function readSourceHash(appRoot, sourceRoots, sourceFiles) {
  const files = [...sourceFiles];
  async function walk(relative) {
    for (const entry of await fs.readdir(path.join(appRoot, relative), { withFileTypes: true })) {
      const child = `${relative}/${entry.name}`;
      if (entry.isDirectory()) await walk(child);
      else if (entry.isFile()) files.push(child);
    }
  }
  for (const root of sourceRoots) await walk(root);
  const hash = createHash("sha256");
  for (const file of files.sort()) {
    hash.update(JSON.stringify([file, createHash("sha256").update(await fs.readFile(path.join(appRoot, file))).digest("hex")]));
  }
  return hash.digest("hex");
}

export function readActivationSourceHash(appRoot) {
  return readSourceHash(appRoot, adapterSourceRoots, activationSourceFiles);
}

export function readLegacyActivationSourceHash(appRoot) {
  return readSourceHash(appRoot, legacySourceRoots, legacySourceFiles);
}

export function runActivationProcess({ cwd, command, args, label, env = {} }) {
  process.stdout.write(`[vgpu] ${label}\n`);
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, shell: false, env: { ...process.env, ...env, CI: "true" }, stdio: ["ignore", "pipe", "pipe"] });
    let tail = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (chunk) => {
      tail = (tail + chunk.toString()).slice(-12_000);
    });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolve() : reject(new Error(`VGPU ${label} failed (${code}):\n${tail}`)));
  });
}

export function activationExec(manager, binary, args) {
  return { command: manager, args: manager === "npm" ? ["exec", "--", binary, ...args] : ["exec", binary, ...args] };
}

export async function verifyActivationCandidate({ appRoot, manager, execute = runActivationProcess }) {
  await execute({ cwd: appRoot, label: "adapter-types",
    ...activationExec(manager, "tsc", ["-p", "toolcraft/renderer-providers/vgpu/tsconfig.json"]) });
}

export async function assertInstalledActivationTuple(appRoot, dependencies) {
  let lock;
  try { lock = { manager: "npm", value: JSON.parse(await fs.readFile(path.join(appRoot, "package-lock.json"), "utf8")) }; }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    lock = { manager: "pnpm", value: await fs.readFile(path.join(appRoot, "pnpm-lock.yaml"), "utf8") };
  }
  for (const dependency of dependencies) {
    if (lock.manager === "npm") {
      const entry = lock.value.packages?.[`node_modules/${dependency.name}`];
      if (entry?.version !== dependency.version || entry?.integrity !== dependency.integrity) throw new Error(`Lockfile integrity/version mismatch for ${dependency.name}.`);
    } else {
      const key = `${dependency.name}@${dependency.version}`;
      const lines = lock.value.split(/\r?\n/u);
      const matches = lines.flatMap((line, index) => line === `  ${key}:` || line === `  '${key}':` ? [index] : []);
      const integrity = matches.map((index) => lines[index + 1]?.match(/^    resolution: \{integrity: ([^,}\s]+)\}$/u)?.[1]).filter(Boolean);
      if (integrity.length !== 1 || integrity[0] !== dependency.integrity) throw new Error(`Lockfile integrity mismatch for ${dependency.name}.`);
    }
    const manifest = JSON.parse(await fs.readFile(path.join(appRoot, "node_modules", dependency.name, "package.json"), "utf8"));
    if (manifest.name !== dependency.name || manifest.version !== dependency.version) {
      throw new Error(`Installed ${dependency.name} does not match its exact resolved version.`);
    }
  }
}
