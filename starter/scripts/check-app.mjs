#!/usr/bin/env node

import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(import.meta.url);
const defaultRootDir = path.resolve(path.dirname(scriptPath), "..");

const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mts", ".mjs", ".css"]);
const testFilePattern = /\.(?:test|spec)\.[cm]?[jt]sx?$/u;

const productCodeRules = [
  {
    pattern: /from\s+["'](?:@\/toolcraft|@repo)\/ui\/components\//u,
    message: "Import UI components from the public '@/toolcraft/ui' root, not private subpaths.",
  },
  {
    pattern: /\bToolcraftApp\b/u,
    message: "Do not render ToolcraftApp directly; export composition via composeToolcraftApp().",
  },
  {
    pattern: /from\s+["'](?:packages|apps)\//u,
    message: "Generated product code must not import monorepo packages/ or apps/ paths.",
  },
  {
    pattern: /from\s+["']mediabunny["']/u,
    message: "Do not import mediabunny directly; use runtime videoExportModule() + scene.rasterFrameRenderer.",
  },
  {
    pattern: /\bnew\s+MediaRecorder\b/u,
    message: "Do not use MediaRecorder directly; use runtime videoExportModule() + scene.rasterFrameRenderer.",
  },
  {
    pattern: /\.\s*(?:toDataURL|toBlob)\s*\(/u,
    message: "Do not encode or download canvas images directly; use runtime imageExportModule() + scene.rasterFrameRenderer.",
  },
  {
    pattern: /\b(?:localStorage|indexedDB)\s*\./u,
    message: "Do not access localStorage or indexedDB directly; runtime owns workspace persistence.",
  },
  {
    pattern: /<input\b[^>]*\btype\s*=\s*["'](?:range|color|checkbox|radio|file)["']/u,
    message: "Use built-in Toolcraft schema controls instead of native <input> elements.",
  },
  {
    pattern: /<select\b/u,
    message: "Use built-in Toolcraft 'select' or 'segmented' schema controls instead of native <select>.",
  },
  {
    pattern: /<style\b/u,
    message: "Do not inject raw <style> tags; use locally imported *.module.css files.",
  },
];

async function collectFiles(dir, rootDir, out = []) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error?.code === "ENOENT") return out;
    throw error;
  }
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    const rel = path.relative(rootDir, abs).split(path.sep).join("/");
    if (entry.isDirectory()) {
      if (rel === "src/toolcraft" || rel === "src/routes") continue;
      await collectFiles(abs, rootDir, out);
    } else if (entry.isFile() && sourceExtensions.has(path.extname(entry.name))) {
      out.push({ abs, rel });
    }
  }
  return out;
}

function lineNumberAt(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

async function readIfExists(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

export async function evaluateAppBoundary({ rootDir = defaultRootDir } = {}) {
  const violations = [];
  const schemaCandidates = ["src/app/app-schema.ts", "src/app/app-schema.ts"];
  const compositionCandidates = ["src/app/app-composition.tsx", "src/app/app-composition.tsx"];

  let schemaFound = null;
  for (const rel of schemaCandidates) {
    const src = await readIfExists(path.join(rootDir, rel));
    if (src !== null) {
      schemaFound = { rel, src };
      break;
    }
  }
  if (!schemaFound) {
    violations.push({ file: "src/app/app-schema.ts", line: 1, message: "Missing app schema entry file." });
  } else if (!/\bdefineToolcraft\s*\(/u.test(schemaFound.src)) {
    violations.push({ file: schemaFound.rel, line: 1, message: "App schema must be built with defineToolcraft()." });
  }

  let compositionFound = null;
  for (const rel of compositionCandidates) {
    const src = await readIfExists(path.join(rootDir, rel));
    if (src !== null) {
      compositionFound = { rel, src };
      break;
    }
  }
  if (!compositionFound) {
    violations.push({ file: "src/app/app-composition.tsx", line: 1, message: "Missing app composition entry file." });
  } else if (!/\bcomposeToolcraftApp\s*\(/u.test(compositionFound.src)) {
    violations.push({ file: compositionFound.rel, line: 1, message: "App composition must use composeToolcraftApp()." });
  }

  let svgSceneFile = null;
  let hasRasterScene = false;
  const productFiles = await collectFiles(path.join(rootDir, "src/app"), rootDir);
  for (const { abs, rel } of productFiles) {
    if (testFilePattern.test(rel)) continue;
    const source = await fs.readFile(abs, "utf8");
    if (rel.endsWith(".css")) {
      if (!rel.endsWith(".module.css")) {
        violations.push({ file: rel, line: 1, message: "Product styles must use *.module.css files." });
      }
      if (/@import\b/u.test(source)) {
        violations.push({ file: rel, line: 1, message: "Product CSS Modules must not use @import." });
      }
      if (/:global\b/u.test(source)) {
        violations.push({ file: rel, line: 1, message: "Product CSS Modules must not use :global selectors." });
      }
      continue;
    }

    const isSceneComponent = /\b(?:useToolcraftProductSceneFrame|useToolcraftCanvasViewportFrame)\b/u.test(source);
    if (/<canvas\b/u.test(source) || (isSceneComponent && /<(?:img|image|video)\b/u.test(source))) {
      hasRasterScene = true;
    }
    if (
      svgSceneFile === null &&
      isSceneComponent &&
      /<svg\b/u.test(source) &&
      !/<(?:canvas|img|image|video|foreignObject)\b/iu.test(source)
    ) {
      svgSceneFile = rel;
    }

    for (const rule of productCodeRules) {
      const match = rule.pattern.exec(source);
      if (match) {
        violations.push({
          file: rel,
          line: lineNumberAt(source, match.index),
          message: rule.message,
        });
      }
    }
  }

  const has3dModelModule = schemaFound ? /\bmodel3dModule\s*\(/u.test(schemaFound.src) : false;
  if (svgSceneFile !== null && !hasRasterScene && !has3dModelModule) {
    if (schemaFound && !/\bsvgExportModule\s*\(/u.test(schemaFound.src)) {
      violations.push({
        file: schemaFound.rel,
        line: 1,
        message: `Pure vector SVG scene detected in ${svgSceneFile}; add svgExportModule() to modules so Export SVG and Copy SVG are enabled.`,
      });
    }
    if (compositionFound && !/\bvectorFrameRenderer\b/u.test(compositionFound.src)) {
      violations.push({
        file: compositionFound.rel,
        line: 1,
        message: `Pure vector SVG scene detected in ${svgSceneFile}; provide scene.vectorFrameRenderer so Export SVG and Copy SVG output real vectors.`,
      });
    }
  }

  return {
    checkedFiles: productFiles.length,
    passed: violations.length === 0,
    violations,
  };
}

export async function runAppCheck({ logger = console, rootDir = defaultRootDir } = {}) {
  const result = await evaluateAppBoundary({ rootDir });
  if (!result.passed) {
    logger.error("Toolcraft app boundary check failed:");
    for (const v of result.violations) {
      logger.error(`- ${v.file}:${v.line}: ${v.message}`);
    }
    return false;
  }
  logger.log(`Toolcraft app boundary check passed (${result.checkedFiles} product files).`);
  return true;
}

const isDirectExecution =
  process.argv[1] &&
  fsSync.realpathSync(path.resolve(process.argv[1])) === fsSync.realpathSync(scriptPath);

if (isDirectExecution) {
  const passed = await runAppCheck();
  if (!passed) process.exitCode = 1;
}
