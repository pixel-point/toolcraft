#!/usr/bin/env node

import { existsSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import spawn from "cross-spawn";

import { runAppCheck } from "./check-app.mjs";
import {
  isPortAvailable,
  readSavedToolcraftPort,
  waitForToolcraftAppOnPort,
} from "./toolcraft-port.mjs";
import { verifyAppInBrowser } from "./verify-app-browser.mjs";

const scriptPath = fileURLToPath(import.meta.url);
const defaultRootDir = path.resolve(path.dirname(scriptPath), "..");

export function parseVerifyArgs(argv) {
  const flags = {
    controls: null,
    export: null,
    noBuild: false,
    noExport: false,
    noReload: false,
    noTypecheck: false,
    quick: false,
    url: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--quick") flags.quick = true;
    else if (arg === "--no-build") flags.noBuild = true;
    else if (arg === "--no-typecheck") flags.noTypecheck = true;
    else if (arg === "--no-export") flags.noExport = true;
    else if (arg === "--export") flags.export = true;
    else if (arg === "--no-reload") flags.noReload = true;
    else if (arg.startsWith("--url=")) flags.url = arg.slice("--url=".length);
    else if (arg === "--url" && argv[i + 1]) flags.url = argv[++i];
    else if (arg.startsWith("--controls=")) {
      flags.controls = arg
        .slice("--controls=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === "--controls" && argv[i + 1]) {
      flags.controls = argv[++i]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return flags;
}

function runBin(rootDir, binName, args) {
  const binPath = path.join(
    rootDir,
    "node_modules",
    ".bin",
    process.platform === "win32" ? `${binName}.cmd` : binName,
  );
  return new Promise((resolve, reject) => {
    const child = spawn(binPath, args, { cwd: rootDir, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${binName} ${args.join(" ")} exited with code ${code ?? 1}`));
    });
  });
}

async function resolveOrStartServer({ mode, rootDir, explicitUrl }) {
  if (explicitUrl) {
    return { owned: false, stop: async () => {}, url: explicitUrl };
  }
  if (mode === "quick") {
    const savedPort = await readSavedToolcraftPort(rootDir);
    if (savedPort && !(await isPortAvailable(savedPort, "127.0.0.1"))) {
      try {
        const running = await waitForToolcraftAppOnPort(savedPort, {
          cwd: rootDir,
          timeoutMs: 1_500,
        });
        console.log(`[toolcraft verify] Reusing running server at ${running.url}`);
        return { owned: false, stop: async () => {}, url: running.url };
      } catch {
        // Saved port belongs to something else; start an isolated server.
      }
    }
  }

  const viteCommand = mode === "full" && existsSync(path.join(rootDir, "dist/index.html"))
    ? "preview"
    : "dev";
  let port = 3200;
  while (port <= 65_535 && !(await isPortAvailable(port, "127.0.0.1"))) {
    port += 1;
  }
  const viteBin = path.join(
    rootDir,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "vite.cmd" : "vite",
  );
  const child = spawn(
    viteBin,
    [viteCommand, "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
    { cwd: rootDir, stdio: ["ignore", "pipe", "pipe"] },
  );
  let stderrTail = "";
  child.stderr?.on("data", (chunk) => {
    stderrTail = (stderrTail + chunk.toString()).slice(-4000);
  });

  const exitedEarly = new Promise((_, reject) => {
    child.once("exit", (code) => {
      reject(new Error(`Vite ${viteCommand} exited early (code ${code}):\n${stderrTail}`));
    });
  });

  const stop = async () => {
    if (child.exitCode === null && !child.killed) {
      child.kill("SIGTERM");
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (child.exitCode === null) child.kill("SIGKILL");
          resolve();
        }, 2_000);
        child.once("exit", () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  };

  try {
    const ready = await Promise.race([
      waitForToolcraftAppOnPort(port, { cwd: rootDir, timeoutMs: 25_000 }),
      exitedEarly,
    ]);
    return { owned: true, stop, url: ready.url };
  } catch (error) {
    await stop();
    throw error;
  }
}

export async function runVerifyApp({ argv = process.argv.slice(2), rootDir = defaultRootDir } = {}) {
  const startedAt = Date.now();
  const flags = parseVerifyArgs(argv);
  const mode = flags.quick ? "quick" : "full";
  console.log(`[toolcraft verify] Starting ${mode} verification...`);

  const boundaryOk = await runAppCheck({ rootDir });
  if (!boundaryOk) {
    throw new Error("App boundary check failed.");
  }

  if (mode === "full" && !flags.noBuild) {
    console.log("[toolcraft verify] Typechecking and building production bundle...");
    await runBin(rootDir, "tsc", ["-p", "tsconfig.json", "--noEmit"]);
    await runBin(rootDir, "vite", ["build"]);
  } else if (mode === "quick" && !flags.noTypecheck) {
    console.log("[toolcraft verify] Typechecking...");
    await runBin(rootDir, "tsc", ["-p", "tsconfig.json", "--noEmit"]);
  }

  const server = await resolveOrStartServer({
    explicitUrl: flags.url,
    mode,
    rootDir,
  });

  try {
    const report = await verifyAppInBrowser({
      checkExport: flags.noExport ? false : flags.export ?? mode === "full",
      checkReload: flags.noReload ? false : mode === "full",
      controlsFilter: flags.controls,
      mode,
      rootDir,
      url: server.url,
    });
    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    console.log(`[toolcraft verify] PASSED (${mode}) in ${elapsedSec}s.`);
    return report;
  } finally {
    await server.stop();
  }
}

const isDirectExecution =
  process.argv[1] &&
  realpathSync(path.resolve(process.argv[1])) === realpathSync(scriptPath);

if (isDirectExecution) {
  runVerifyApp().catch((error) => {
    console.error(`[toolcraft verify] FAILED: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
}
