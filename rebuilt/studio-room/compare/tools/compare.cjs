// Drives the original and the rebuilt Studio Room with the same steps and writes
// what it measured (JSON + PNG) into <out>/<side>/.
//
//   node compare.cjs <side> <url> <outDir> [--settings-from <dir>]
//
// The scene is DOM + SVG (no <canvas>), so the scene is captured as element
// screenshots of the section at device pixel ratio 1. Stillness: the static part
// runs with prefers-reduced-motion (the product's own switch: no shuffle, no
// parallax, no trail); the interaction part runs with motion and long intervals.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const [side, url, outRoot, ...rest] = process.argv.slice(2);
const crossDir = rest[0] === "--settings-from" ? rest[1] : null;
const out = path.join(outRoot, side);
fs.mkdirSync(out, { recursive: true });
const log = (...args) => console.log(`[${side}]`, ...args);
const VIEWPORT = { width: 2600, height: 1300 };
const SECTION = "[data-recraft-native-section]";

const initScript = () => {
  const store = { alerts: [], anchors: [], blobs: [], fileInputs: [], lastFileInput: null };
  window.__probe = store;
  window.alert = (message) => { store.alerts.push(String(message)); };
  window.confirm = (message) => { store.alerts.push(`confirm: ${String(message)}`); return true; };
  const inputClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function click() {
    if (this.type === "file") {
      store.lastFileInput = this;
      store.fileInputs.push({ accept: this.accept, multiple: this.multiple });
      return undefined;
    }
    return inputClick.call(this);
  };
  const anchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function click() {
    if (this.hasAttribute("download")) {
      store.anchors.push({ download: this.getAttribute("download"), href: this.href.slice(0, 60) });
      return undefined;
    }
    return anchorClick.call(this);
  };
  const createObjectURL = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (object) => {
    const objectUrl = createObjectURL(object);
    if (object instanceof Blob && /json|text/.test(object.type)) {
      const record = { size: object.size, text: null, type: object.type };
      store.blobs.push(record);
      object.text().then((text) => { record.text = text; });
    }
    return objectUrl;
  };
};

async function newPage(browser, { reducedMotion }) {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    reducedMotion: reducedMotion ? "reduce" : "no-preference",
    viewport: VIEWPORT,
  });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console.error: ${message.text().slice(0, 300)}`);
  });
  page.on("dialog", (dialog) => { errors.push(`dialog: ${dialog.message()}`); dialog.dismiss().catch(() => {}); });
  return { context, errors, page };
}

const field = (page, target) => page.locator(`[data-toolcraft-control-target="${target}"]`);

// A stable signature of everything the scene shows; polled until it stops changing.
async function sceneSignature(page) {
  return page.evaluate(() => {
    const room = document.querySelector("[data-studio-room]");
    if (!room) return "no-room";
    const parts = [];
    for (const image of room.querySelectorAll("img")) {
      const style = getComputedStyle(image);
      parts.push(`${image.complete && image.naturalWidth > 0 ? 1 : 0}:${style.opacity}:${style.filter}:${style.transform}`);
    }
    for (const slot of room.querySelectorAll('[class*="_tileSlot_"]')) parts.push(getComputedStyle(slot).transform);
    const wall = room.querySelector('[class*="_backWall_"]');
    if (wall) { const box = wall.getBoundingClientRect(); parts.push(`${box.x},${box.y},${box.width},${box.height}`); }
    parts.push(String(room.querySelectorAll("line").length), String(room.querySelectorAll("rect").length));
    for (const group of room.querySelectorAll("[data-studio-room-trail]")) parts.push(getComputedStyle(group).opacity);
    parts.push(document.fonts.status);
    return parts.join("|");
  });
}

async function settle(page, { quiet = 6, interval = 150, timeout = 25000 } = {}) {
  const start = Date.now();
  let previous = null;
  let same = 0;
  while (Date.now() - start < timeout) {
    const current = await sceneSignature(page);
    same = current === previous ? same + 1 : 0;
    previous = current;
    if (same >= quiet) return true;
    await page.waitForTimeout(interval);
  }
  return false;
}

async function waitForRoom(page, { tiles = 9, thumbnails = 24 } = {}) {
  await page.waitForSelector("[data-studio-room]", { timeout: 30000 });
  await page.waitForFunction(
    ({ tiles, thumbnails }) => {
      const images = [...document.querySelectorAll("[data-studio-room] img")];
      const thumbs = [...document.querySelectorAll('[data-toolcraft-control-target="tiles.images"] img')];
      return (
        document.fonts.status === "loaded" &&
        (tiles === null || images.length === tiles) &&
        images.every((image) => image.complete && image.naturalWidth > 0) &&
        (thumbnails === null || thumbs.length === thumbnails)
      );
    },
    { tiles, thumbnails },
    { timeout: 30000 },
  );
  return settle(page);
}

// ---------- reading the panel as the user sees it ----------
async function panelInventory(page) {
  return page.evaluate(() => {
    const text = (node) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
    const sections = [];
    for (const section of document.querySelectorAll("[data-toolcraft-controls-section-anchor]")) {
      const id = section.getAttribute("data-toolcraft-controls-section-anchor").replace("toolcraft-controls-section-", "");
      const header = section.querySelector('[data-slot="control-section-header"]');
      const controls = [];
      for (const control of section.querySelectorAll("[data-toolcraft-control-target]")) {
        const entry = {
          id: control.getAttribute("data-toolcraft-control-id"),
          label: text(control.querySelector('[data-slot="template-field-label-text"]')) || null,
          target: control.getAttribute("data-toolcraft-control-target"),
        };
        const range = control.querySelector('input[type="range"]');
        const toggle = control.querySelector('[role="switch"]');
        const segmented = control.querySelector('[data-slot="toggle-group"]');
        const combobox = control.querySelector('[role="combobox"]');
        const pad = control.querySelector("[data-vector-pad-coordinate-mode]");
        const actions = control.querySelector('[data-slot="panel-actions"]');
        const textboxes = [...control.querySelectorAll('input:not([type="range"]):not([type="checkbox"]):not([type="file"]):not([aria-hidden="true"])')];
        if (range) {
          Object.assign(entry, {
            kind: "slider",
            max: Number(range.max),
            min: Number(range.min),
            sliderVariant: control.querySelector('[data-slot="slider"]')?.getAttribute("data-variant") ?? null,
            step: Number(range.step),
            value: Number(range.getAttribute("aria-valuenow")),
            valueText: text(control.querySelector('button[aria-label^="Edit "]')),
          });
        } else if (toggle) {
          Object.assign(entry, { kind: "switch", value: toggle.getAttribute("aria-checked") === "true" });
        } else if (segmented) {
          const options = [...segmented.querySelectorAll("button")];
          Object.assign(entry, {
            kind: "segmented",
            options: options.map((option) => text(option)),
            value: text(options.find((option) => option.getAttribute("aria-pressed") === "true")),
          });
        } else if (pad) {
          Object.assign(entry, {
            coordinateMode: pad.getAttribute("data-vector-pad-coordinate-mode"),
            editors: [...control.querySelectorAll('button[aria-label^="Edit "]')].map((button) => `${button.getAttribute("aria-label")} = ${text(button)}`),
            kind: "vector",
            locks: [...control.querySelectorAll('button[aria-label^="Lock "]')].map((button) => button.getAttribute("aria-label")),
          });
        } else if (combobox) {
          Object.assign(entry, { kind: "select", value: text(combobox) });
        } else if (actions) {
          Object.assign(entry, { buttons: [...actions.querySelectorAll("button")].map((button) => text(button)), kind: "actions" });
        } else if (control.querySelector('[data-slot^="file-upload"], input[type="file"]') || entry.target === "tiles.images") {
          Object.assign(entry, {
            buttons: [...control.querySelectorAll("button")].map((button) => button.getAttribute("aria-label") ?? text(button)).filter((name) => !/studio-room-\d+/.test(name)),
            kind: "fileDrop",
            thumbnails: control.querySelectorAll("img").length,
          });
        } else if (textboxes.length > 0) {
          Object.assign(entry, {
            inputs: textboxes.map((input) => ({ name: input.getAttribute("aria-label"), value: input.value })),
            kind: textboxes.length > 1 ? "colorOpacity" : / hex$/.test(textboxes[0].getAttribute("aria-label") ?? "") ? "color" : "text",
            unitText: text(control).replace(entry.label ?? "", "").trim().slice(0, 12) || null,
          });
        } else {
          Object.assign(entry, { kind: "unknown", text: text(control).slice(0, 80) });
        }
        entry.help = control.querySelector("[data-control-field-help]") ? control.querySelector("[data-control-field-help]").getAttribute("aria-label") : null;
        controls.push(entry);
      }
      sections.push({
        collapsed: section.getAttribute("data-collapsed"),
        collapsible: Boolean(header?.querySelector("[data-control-section-collapse-button]")),
        controls,
        id,
        resettable: Boolean(header?.querySelector("[data-control-section-reset-button]")),
        title: header ? text(header.querySelector('[data-slot="panel-title"], [data-control-section-title-text]')) : null,
      });
    }
    const allButtons = [...document.querySelectorAll('[data-slot="toolcraft-runtime-app"] button')].map((button) => button.getAttribute("aria-label") ?? text(button));
    return {
      exportButtons: allButtons.filter((name) => /^Export (PNG|JPG|SVG|MP4|WebM|Video|Image)/i.test(name)),
      panelHeaderButtons: allButtons.filter((name) => /controls/i.test(name)),
      sections,
      toolbarButtons: [...document.querySelectorAll('[data-toolcraft-inspect-toolbar="true"] button')].map((button) => button.getAttribute("aria-label") ?? text(button)),
    };
  });
}

// ---------- reading the scene ----------
async function sceneFacts(page) {
  return page.evaluate(() => {
    const round = (value) => Math.round(value * 1000) / 1000;
    const rect = (element) => {
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return { height: round(box.height), width: round(box.width), x: round(box.x), y: round(box.y) };
    };
    const css = (element, ...names) => {
      if (!element) return null;
      const style = getComputedStyle(element);
      return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
    };
    const section = document.querySelector("[data-recraft-native-section]");
    const room = document.querySelector("[data-studio-room]");
    const sectionBox = section?.getBoundingClientRect();
    const relative = (element) => {
      const box = rect(element);
      return box && sectionBox ? { ...box, x: round(box.x - sectionBox.x), y: round(box.y - sectionBox.y) } : box;
    };
    const wall = room?.querySelector('[class*="_backWall_"]');
    const grid = (selector) => {
      const svg = room?.querySelector(selector);
      if (!svg) return null;
      const group = svg.querySelector(":scope > g");
      return { ...css(group, "opacity", "stroke", "stroke-width"), lines: svg.querySelectorAll("line").length, rects: svg.querySelectorAll("rect").length };
    };
    const inner = room?.querySelector("[data-studio-room-inner-grid]");
    const hashImage = (image) => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, 24, 24);
        const data = context.getImageData(0, 0, 24, 24).data;
        let hash = 2166136261;
        for (let index = 0; index < data.length; index += 1) hash = Math.imul(hash ^ data[index], 16777619) >>> 0;
        return hash.toString(16).padStart(8, "0");
      } catch (error) {
        return `error:${error.message}`;
      }
    };
    const world = document.querySelector("[data-toolcraft-canvas-world]");
    const surface = document.querySelector("[data-toolcraft-canvas-mode]");
    const viewport = document.querySelector('[data-slot="toolcraft-runtime-canvas"]');
    return {
      backWall: wall
        ? {
            ...css(wall, "background-color", "border-left-color", "border-left-width", "border-top-left-radius", "transform"),
            rect: relative(wall),
            vars: css(wall, "--back-wall-left", "--back-wall-top", "--back-wall-width", "--back-wall-height"),
          }
        : null,
      button: { ...css(room?.querySelector('[class*="_compositionButton_"]'), "margin-top", "font-size"), rect: relative(room?.querySelector('[class*="_compositionButton_"]')) },
      canvasElementsInScene: (document.querySelector("[data-toolcraft-product-scene]") ?? section)?.querySelectorAll("canvas").length ?? 0,
      canvasMode: surface?.getAttribute("data-toolcraft-canvas-mode") ?? null,
      canvasSurface: { overflow: surface ? getComputedStyle(surface).overflow : null, rect: rect(surface) },
      firstRow: { ...css(room?.querySelector('[class*="_firstRow_"]'), "font-size", "gap"), rect: relative(room?.querySelector('[class*="_firstRow_"]')) },
      fonts: { status: document.fonts.status, used: [...new Set([...(room?.querySelectorAll("span, a") ?? [])].map((element) => getComputedStyle(element).fontFamily.split(",")[0].trim()))] },
      grids: { fine: grid('svg[class*="_fineGrid_"]'), main: grid('svg[class*="_grid_"]') },
      innerGrid: inner
        ? {
            lines: Number(inner.getAttribute("data-inner-grid-lines")),
            opacity: inner.querySelector(":scope > g")?.getAttribute("opacity"),
            stops: [...inner.querySelectorAll("linearGradient:first-child stop")].map((stop) => stop.getAttribute("stop-color")),
            y2: inner.querySelector("linearGradient")?.getAttribute("y2"),
          }
        : null,
      productScene: (() => {
        const scene = document.querySelector("[data-toolcraft-product-scene]");
        return scene ? { rect: rect(scene), status: scene.getAttribute("data-toolcraft-product-scene-status"), style: scene.getAttribute("style") } : null;
      })(),
      room: rect(room),
      secondRow: { ...css(room?.querySelector('[class*="_secondRow_"]'), "font-size", "margin-top"), rect: relative(room?.querySelector('[class*="_secondRow_"]')) },
      section: { rect: rect(section), styleHeight: section?.style.height ?? null, styleWidth: section?.style.width ?? null },
      tiles: {
        count: Number(room?.querySelector("[data-studio-room-tiles]")?.getAttribute("data-studio-room-tiles") ?? -1),
        slots: [...(room?.querySelectorAll('[class*="_tileSlot_"]') ?? [])].map((slot) => {
          const images = [...slot.querySelectorAll("img")];
          const image = images.at(-1);
          return {
            images: images.length,
            opacity: image ? getComputedStyle(image).opacity : null,
            pixels: image ? hashImage(image) : null,
            imageTransform: image ? getComputedStyle(image).transform : null,
            shadow: image ? getComputedStyle(image).boxShadow : null,
            transform: getComputedStyle(slot).transform,
          };
        }),
      },
      trail: [...(room?.querySelectorAll("[data-studio-room-trail]") ?? [])].map((group) => ({ lines: group.querySelectorAll("line").length, opacity: getComputedStyle(group).opacity, side: group.getAttribute("data-side") })),
      viewport: {
        background: viewport ? getComputedStyle(viewport).backgroundColor : null,
        cursor: viewport ? getComputedStyle(viewport).cursor : null,
        dots: Boolean(viewport?.querySelector("pattern, [data-slot*='dot']")),
        infiniteBackgroundColor: viewport?.getAttribute("data-toolcraft-infinite-background-color") ?? null,
        panState: viewport?.getAttribute("data-canvas-pan-state") ?? null,
      },
      world: world
        ? { offsetX: world.getAttribute("data-toolcraft-canvas-offset-x"), offsetY: world.getAttribute("data-toolcraft-canvas-offset-y"), style: world.getAttribute("style"), zoom: world.getAttribute("data-toolcraft-canvas-zoom") }
        : null,
    };
  });
}

async function capture(page, name, { fullPage = false } = {}) {
  await settle(page);
  const facts = await sceneFacts(page);
  if (fullPage) await page.screenshot({ path: path.join(out, `${name}.page.png`) });
  const section = page.locator(SECTION);
  if (await section.count()) await section.screenshot({ path: path.join(out, `${name}.section.png`) });
  fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(facts, null, 2));
  log(`captured ${name}: tiles=${facts.tiles.count} section=${JSON.stringify(facts.section.rect)} mode=${facts.canvasMode}`);
  return facts;
}

// ---------- driving controls through the real UI ----------
async function setNumber(page, target, value) {
  const control = field(page, target);
  await control.scrollIntoViewIfNeeded();
  await control.locator('button[aria-label^="Edit "]').first().click();
  const input = control.getByRole("textbox").first();
  await input.fill(String(value));
  await input.press("Enter");
  const now = Number(await control.locator('input[type="range"]').getAttribute("aria-valuenow"));
  if (Math.abs(now - value) > 1e-9) throw new Error(`${target}: wanted ${value}, slider reports ${now}`);
}
async function setSwitch(page, target, on) {
  const toggle = field(page, target).getByRole("switch");
  await toggle.scrollIntoViewIfNeeded();
  if ((await toggle.getAttribute("aria-checked")) !== String(on)) await toggle.click();
  if ((await toggle.getAttribute("aria-checked")) !== String(on)) throw new Error(`${target}: switch did not become ${on}`);
}
async function setHex(page, target, hex, name) {
  const control = field(page, target);
  await control.scrollIntoViewIfNeeded();
  const input = name ? control.getByRole("textbox", { exact: true, name }) : control.getByRole("textbox").first();
  await input.fill(hex);
  await input.press("Enter");
}
async function setSegment(page, target, label) {
  const control = field(page, target);
  await control.scrollIntoViewIfNeeded();
  await control.getByRole("button", { exact: true, name: label }).click();
}
async function typeCanvas(page, target, value) {
  const input = field(page, target).getByRole("textbox").first();
  await input.scrollIntoViewIfNeeded();
  await input.fill(String(value));
  await input.press("Enter");
  await page.waitForTimeout(200);
}
async function canvasFields(page) {
  return page.evaluate(() => {
    const value = (target) => document.querySelector(`[data-toolcraft-control-target="${target}"] input:not([aria-hidden="true"])`)?.value ?? null;
    const ratio = document.querySelector('[data-toolcraft-control-target="canvas.aspectRatio"]');
    return {
      aspectRatio: ratio?.querySelector('[role="combobox"]')?.textContent.trim() ?? null,
      height: value("canvas.size.height"),
      ratioInputs: [...(ratio?.querySelectorAll('input:not([aria-hidden="true"])') ?? [])].map((input) => `${input.getAttribute("aria-label")}=${input.value}`),
      width: value("canvas.size.width"),
    };
  });
}
// Vector pad: press at a fraction of the pad; both toolkits map the pad box to [-1, 1].
async function clickVectorPad(page, target, fx, fy) {
  const pad = field(page, target).locator("[data-vector-pad-coordinate-mode]");
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  await page.mouse.move(box.x + box.width * fx, box.y + box.height * fy);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(150);
  return page.evaluate((t) => [...document.querySelectorAll(`[data-toolcraft-control-target="${t}"] button[aria-label^="Edit "]`)].map((button) => button.textContent.trim()).join(" | "), target);
}

// ---------- settings transfer ----------
async function exportSettings(page) {
  const before = await page.evaluate(() => window.__probe.blobs.length);
  await page.getByRole("button", { exact: true, name: "Export Settings" }).click();
  await page.waitForFunction((count) => window.__probe.blobs.length > count && window.__probe.blobs.at(-1).text !== null, before, { timeout: 10000 });
  return page.evaluate(() => ({ anchor: window.__probe.anchors.at(-1) ?? null, blob: window.__probe.blobs.at(-1) }));
}
async function importSettings(page, text, fileName) {
  const alertsBefore = await page.evaluate(() => window.__probe.alerts.length);
  await page.evaluate(() => { window.__probe.lastFileInput = null; });
  await page.getByRole("button", { exact: true, name: "Import Settings" }).click();
  await page.waitForFunction(() => window.__probe.lastFileInput !== null, null, { timeout: 10000 });
  await page.evaluate(({ text, fileName }) => {
    const input = window.__probe.lastFileInput;
    const transfer = new DataTransfer();
    transfer.items.add(new File([text], fileName, { type: "application/json" }));
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, { fileName, text });
  await page.waitForTimeout(1500);
  return page.evaluate((count) => ({
    alerts: window.__probe.alerts.slice(count),
    fileInput: window.__probe.fileInputs.at(-1) ?? null,
    notices: [...document.querySelectorAll('[role="alert"], [data-sonner-toast], [role="status"]')].map((node) => node.textContent.replace(/\s+/g, " ").trim()).filter(Boolean),
  }), alertsBefore);
}
async function readValues(page, targets) {
  return page.evaluate((targets) => {
    const result = {};
    for (const target of targets) {
      const control = document.querySelector(`[data-toolcraft-control-target="${target}"]`);
      if (!control) { result[target] = "<absent>"; continue; }
      const range = control.querySelector('input[type="range"]');
      const toggle = control.querySelector('[role="switch"]');
      const pressed = control.querySelector('[data-slot="toggle-group"] button[aria-pressed="true"]');
      const input = control.querySelector('input:not([type="range"]):not([type="checkbox"]):not([aria-hidden="true"])');
      result[target] = range ? Number(range.getAttribute("aria-valuenow")) : toggle ? toggle.getAttribute("aria-checked") === "true" : pressed ? pressed.textContent.trim() : input ? input.value : control.textContent.replace(/\s+/g, " ").trim().slice(0, 40);
    }
    return result;
  }, targets);
}

const PRODUCT_TARGETS = [
  "room.depth", "room.vanishing", "room.wallFill", "room.wallBorder.colorOpacity", "room.wallBorder.width",
  "room.innerGrid.enabled", "room.innerGrid.depth", "room.innerGrid.falloff", "room.innerGrid.opacity",
  "composition.firstRowScale", "composition.secondRowScale", "composition.lineGap", "composition.buttonGap",
  "grid.columns", "grid.rows", "grid.depthDivisions", "grid.color", "grid.opacity", "grid.thickness",
  "fineGrid.enabled", "fineGrid.subdivision", "fineGrid.color", "fineGrid.opacity", "fineGrid.thickness",
  "tiles.perSurface", "tiles.interval", "tiles.shuffleStyle", "tiles.develop", "tiles.hoverLift", "tiles.fog",
  "motion.enabled", "motion.parallax", "motion.smoothness", "motion.scrollNudge",
  "trail.enabled", "trail.amount", "trail.strength", "trail.fade",
  "canvas.infinity", "canvas.workspaceBackground", "canvas.aspectRatio", "canvas.size.width", "canvas.size.height",
];

(async () => {
  const browser = await chromium.launch();
  const report = { errors: {}, side, steps: {}, url, userAgent: null, viewport: VIEWPORT };

  // ================= static part (prefers-reduced-motion: reduce) =================
  {
    const { context, errors, page } = await newPage(browser, { reducedMotion: true });
    await page.goto(url, { waitUntil: "load" });
    report.steps.ready = await waitForRoom(page);
    report.userAgent = await page.evaluate(() => navigator.userAgent);
    report.steps.document = await page.evaluate(() => ({
      appTitleMeta: document.querySelector('meta[name="toolcraft-app-title"]')?.content ?? null,
      localStorageKeys: Object.keys(localStorage).sort(),
      title: document.title,
    }));

    // 1. defaults
    report.steps.panelDefaults = await panelInventory(page);
    fs.writeFileSync(path.join(out, "panel-defaults.json"), JSON.stringify(report.steps.panelDefaults, null, 2));
    await capture(page, "01-defaults", { fullPage: true });
    const panelBox = await page.locator('[data-slot="toolcraft-panel-content"]').first().boundingBox();
    if (panelBox) await page.screenshot({ clip: { height: Math.min(1250, panelBox.height + 60), width: panelBox.width + 20, x: panelBox.x - 10, y: Math.max(0, panelBox.y - 50) }, path: path.join(out, "panel-top.png") });
    report.steps.runtimeOwnedPresence = await page.evaluate(() => ({
      backgroundColorControl: Boolean(document.querySelector('[data-toolcraft-control-target*="background" i]:not([data-toolcraft-control-target="canvas.workspaceBackground"])')),
      backgroundSwitch: Boolean(document.querySelector('[data-toolcraft-control-target="export.includeBackground"]')),
      canvasElements: document.querySelectorAll("canvas").length,
      imageExportSection: Boolean(document.querySelector('[data-toolcraft-control-target^="export.image"]')),
      lockRotationSwitch: Boolean(document.querySelector('[data-toolcraft-control-target="canvas.rotationLocked"]')),
      renderScale: Boolean(document.querySelector('[data-toolcraft-control-target="canvas.renderScale"]')),
      saveStateAsDefault: [...document.querySelectorAll("button")].some((button) => /save state as default/i.test(button.textContent)),
      timelineSwitch: Boolean(document.querySelector('[data-toolcraft-control-target="panels.timeline.extended"]')),
      videoExportSection: Boolean(document.querySelector('[data-toolcraft-control-target^="export.video"]')),
    }));
    report.steps.valuesDefaults = await readValues(page, PRODUCT_TARGETS);

    // 2. settings export at defaults
    const exportedDefaults = await exportSettings(page);
    fs.writeFileSync(path.join(out, "settings-defaults.json"), exportedDefaults.blob.text);
    report.steps.exportDefaults = { anchor: exportedDefaults.anchor, size: exportedDefaults.blob.size, type: exportedDefaults.blob.type };

    // 3. product state A: geometry and colours
    await setNumber(page, "room.depth", 0.62);
    report.steps.vectorPadAt_0_8__0_3 = await clickVectorPad(page, "room.vanishing", 0.8, 0.3);
    await setHex(page, "room.wallFill", "#123456");
    await setHex(page, "room.wallBorder.colorOpacity", "#FF0000", "Border color hex");
    await setHex(page, "room.wallBorder.colorOpacity", "80", "Border color opacity");
    await setNumber(page, "room.wallBorder.width", 6);
    await setSwitch(page, "room.innerGrid.enabled", true);
    await setNumber(page, "room.innerGrid.depth", 45);
    await setNumber(page, "room.innerGrid.falloff", 0.8);
    await setNumber(page, "room.innerGrid.opacity", 90);
    report.steps.panelStateA = await panelInventory(page);
    await capture(page, "02-state-a-geometry");
    report.steps.valuesStateA = await readValues(page, PRODUCT_TARGETS);

    // 4. product state B: grid density, fine grid, tiles
    await setNumber(page, "grid.columns", 12);
    await setNumber(page, "grid.rows", 6);
    await setNumber(page, "grid.depthDivisions", 6);
    await setHex(page, "grid.color", "#D93674");
    await setNumber(page, "grid.opacity", 80);
    await setNumber(page, "grid.thickness", 2.5);
    await setNumber(page, "fineGrid.subdivision", 5);
    await setHex(page, "fineGrid.color", "#0055FF");
    await setNumber(page, "fineGrid.opacity", 45);
    await setNumber(page, "fineGrid.thickness", 1.2);
    await setNumber(page, "tiles.perSurface", 4);
    await setNumber(page, "tiles.fog", 0.6);
    await page.waitForFunction(() => [...document.querySelectorAll("[data-studio-room] img")].every((image) => image.complete && image.naturalWidth > 0));
    await capture(page, "03-state-b-grid-tiles");
    report.steps.valuesStateB = await readValues(page, PRODUCT_TARGETS);

    // 5. product state C: centre composition, fine grid off
    await setNumber(page, "composition.firstRowScale", 70);
    await setNumber(page, "composition.secondRowScale", 135);
    await setNumber(page, "composition.lineGap", 30);
    await setNumber(page, "composition.buttonGap", 90);
    await setSwitch(page, "fineGrid.enabled", false);
    await capture(page, "04-state-c-composition");
    report.steps.valuesStateC = await readValues(page, PRODUCT_TARGETS);

    // 6. conditions: Motion off hides its dependents
    await setSwitch(page, "motion.enabled", false);
    report.steps.panelMotionOff = await panelInventory(page);
    await capture(page, "05-state-d-motion-off");
    await setSwitch(page, "motion.enabled", true);

    // 7. settings export of the edited state, then Reset controls and re-import the same file
    const exportedEdited = await exportSettings(page);
    fs.writeFileSync(path.join(out, "settings-edited.json"), exportedEdited.blob.text);
    report.steps.resetButton = await page.evaluate(() => [...document.querySelectorAll("button")].map((button) => button.getAttribute("aria-label")).filter((name) => name && /reset/i.test(name)));
    await page.getByRole("button", { name: /^Reset controls$/i }).first().click().catch((error) => { report.steps.resetError = error.message; });
    await page.waitForTimeout(500);
    await waitForRoom(page, { tiles: null }).catch(() => {});
    report.steps.valuesAfterReset = await readValues(page, PRODUCT_TARGETS);
    await capture(page, "06-after-reset");
    report.steps.importOwnEdited = await importSettings(page, exportedEdited.blob.text, exportedEdited.anchor?.download ?? "settings.json");
    await settle(page);
    report.steps.valuesAfterOwnImport = await readValues(page, PRODUCT_TARGETS);
    await capture(page, "07-after-own-import");

    // 8. import the other side's files (written by an earlier run of the other side)
    if (crossDir) {
      report.steps.crossImport = {};
      const own = JSON.parse(exportedEdited.blob.text);
      const tryImport = async (label, text, fileName) => {
        const before = await readValues(page, PRODUCT_TARGETS);
        const outcome = await importSettings(page, text, fileName);
        await settle(page);
        const after = await readValues(page, PRODUCT_TARGETS);
        report.steps.crossImport[label] = { ...outcome, changedTargets: Object.keys(after).filter((key) => JSON.stringify(after[key]) !== JSON.stringify(before[key])) };
      };
      // put the workspace back to defaults so that an accepted import is visible as a change
      await page.getByRole("button", { name: /^Reset controls$/i }).first().click();
      await page.waitForTimeout(500);
      await waitForRoom(page, { tiles: null }).catch(() => {});
      for (const fileName of ["settings-defaults.json", "settings-edited.json"]) {
        const file = path.join(crossDir, fileName);
        if (!fs.existsSync(file)) { report.steps.crossImport[fileName] = { skipped: `missing ${file}` }; continue; }
        await tryImport(`other side's ${fileName}, unchanged`, fs.readFileSync(file, "utf8"), fileName);
      }
      const otherEdited = path.join(crossDir, "settings-edited.json");
      if (fs.existsSync(otherEdited)) {
        const other = JSON.parse(fs.readFileSync(otherEdited, "utf8"));
        await tryImport("other side's edited file with this side's appId", JSON.stringify({ ...other, appId: own.appId }), "variant.json");
        await tryImport("other side's edited file with this side's appId and version", JSON.stringify({ ...other, appId: own.appId, version: own.version }), "variant.json");
        await tryImport("this side's own edited file with the other side's appId", JSON.stringify({ ...own, appId: other.appId }), "variant.json");
        await tryImport("this side's own edited file with the other side's version", JSON.stringify({ ...own, version: other.version }), "variant.json");
      }
      await tryImport("this side's own edited file, unchanged (control)", exportedEdited.blob.text, "own.json");
    }
    report.errors.static = [...errors];
    await context.close();
  }

  // ================= canvas part (fresh workspace, reduced motion) =================
  {
    const { context, errors, page } = await newPage(browser, { reducedMotion: true });
    await page.goto(url, { waitUntil: "load" });
    await waitForRoom(page);
    const steps = {};
    steps.finiteDefault = { fields: await canvasFields(page), scene: await capture(page, "10-finite-default", { fullPage: true }) };

    // Infinity on
    await setSwitch(page, "canvas.infinity", true);
    await page.waitForTimeout(400);
    steps.infinityOn = { fields: await canvasFields(page), panel: (await panelInventory(page)).sections.filter((section) => section.id.startsWith("runtime")), scene: await capture(page, "11-infinity-on", { fullPage: true }) };

    // plain mouse drag on the scene, then Space + drag
    const viewportBox = await page.getByRole("application", { name: "Canvas viewport" }).boundingBox();
    const start = { x: viewportBox.x + viewportBox.width * 0.3, y: viewportBox.y + viewportBox.height * 0.75 };
    const worldBefore = (await sceneFacts(page)).world;
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 80, start.y + 40, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const worldAfterPlainDrag = (await sceneFacts(page)).world;
    // Space must not reach the switch that was clicked last.
    await page.evaluate(() => document.activeElement?.blur());
    await page.getByRole("application", { name: "Canvas viewport" }).focus().catch(() => {});
    steps.focusBeforeSpace = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName ?? null);
    await page.keyboard.down("Space");
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 80, start.y + 40, { steps: 5 });
    await page.mouse.up();
    await page.keyboard.up("Space");
    await page.waitForTimeout(250);
    const worldAfterSpaceDrag = (await sceneFacts(page)).world;
    steps.pan = { worldAfterPlainDrag, worldAfterSpaceDrag, worldBefore };
    await capture(page, "12-infinity-after-pan", { fullPage: true });

    // Infinity off restores the artboard
    await setSwitch(page, "canvas.infinity", false);
    await page.waitForTimeout(400);
    steps.infinityOff = { fields: await canvasFields(page), scene: await capture(page, "13-infinity-off", { fullPage: true }) };
    await page.getByRole("button", { exact: true, name: "Center canvas" }).click();
    await page.waitForTimeout(300);
    steps.afterCenter = (await sceneFacts(page)).world;

    // typed canvas width, then typed canvas height
    await typeCanvas(page, "canvas.size.width", 1600);
    steps.typedWidth1600 = { fields: await canvasFields(page), scene: await capture(page, "14-typed-width-1600", { fullPage: true }) };
    await typeCanvas(page, "canvas.size.height", 1200);
    steps.typedHeight1200 = { fields: await canvasFields(page), scene: await capture(page, "15-typed-height-1200", { fullPage: true }) };

    // workspace selector (latest runtime only)
    const workspace = field(page, "canvas.workspaceBackground");
    steps.workspacePresent = (await workspace.count()) > 0;
    if (steps.workspacePresent) {
      await workspace.getByRole("combobox").click();
      steps.workspaceOptions = await page.getByRole("option").allTextContents();
      await page.getByRole("option", { name: "Blanc" }).click();
      await page.waitForTimeout(300);
      await capture(page, "16-workspace-blanc", { fullPage: true });
    }
    steps.persisted = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key).length])));
    await page.waitForTimeout(1200);
    const beforeReload = { fields: await canvasFields(page), values: await readValues(page, PRODUCT_TARGETS) };
    await page.reload({ waitUntil: "load" });
    await waitForRoom(page).catch(() => {});
    steps.reload = { after: { fields: await canvasFields(page), values: await readValues(page, PRODUCT_TARGETS) }, before: beforeReload };
    report.steps.canvas = steps;
    report.errors.canvas = [...errors];
    await context.close();
  }

  // ================= interaction part (motion on) =================
  {
    const { context, errors, page } = await newPage(browser, { reducedMotion: false });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForSelector("[data-studio-room]");
    // Keep the shuffle out of the measurement window and remove the velocity-driven trail.
    await setNumber(page, "tiles.interval", 5);
    await setSwitch(page, "trail.enabled", false);
    await setNumber(page, "motion.scrollNudge", 0);
    await setNumber(page, "tiles.hoverLift", 1);
    await setNumber(page, "tiles.interval", 5);
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll("[data-studio-room] img")];
      return images.length === 9 && images.every((image) => image.complete && image.naturalWidth > 0);
    });
    const steps = {};
    const box = await page.locator(SECTION).boundingBox();
    // rest
    await page.mouse.move(5, 5);
    await settle(page, { quiet: 5, timeout: 4000 });
    steps.rest = await sceneFacts(page);
    // pointer at 78% / 30% of the section
    const point = { x: box.x + box.width * 0.78, y: box.y + box.height * 0.3 };
    await page.mouse.move(point.x, point.y, { steps: 6 });
    const settled = await settle(page, { interval: 120, quiet: 6, timeout: 2600 });
    steps.pointerSettled = settled;
    steps.pointer = await sceneFacts(page);
    await page.locator(SECTION).screenshot({ path: path.join(out, "20-pointer-parallax.section.png") });
    // click the call to action: record where the link points and whether the canvas panned
    const link = page.locator("[data-studio-room] a");
    steps.link = { href: await link.getAttribute("href"), target: await link.getAttribute("target") };
    report.steps.interaction = steps;
    report.steps.interactionValues = await readValues(page, PRODUCT_TARGETS);
    report.errors.interaction = [...errors];
    await context.close();
  }

  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
  log("done", JSON.stringify(report.errors));
  await browser.close();
})().catch((error) => {
  console.error(`[${side}] FAILED`, error);
  process.exit(1);
});
