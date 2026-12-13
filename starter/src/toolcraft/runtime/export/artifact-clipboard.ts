import {
  normalizeToolcraftExportError,
  ToolcraftArtifactExportError,
  type ToolcraftArtifactExportFailure,
} from "./export-error";

const copyPngFailure: ToolcraftArtifactExportFailure = Object.freeze({
  code: "artifact-clipboard-failed",
  message: "Toolcraft could not copy the PNG to the clipboard.",
});

const copySvgFailure: ToolcraftArtifactExportFailure = Object.freeze({
  code: "artifact-clipboard-failed",
  message: "Toolcraft could not copy the SVG to the clipboard.",
});

export function stripToolcraftSvgXmlDeclaration(source: string): string {
  return source.replace(/^\s*<\?xml\b[^?]*\?>\s*/u, "");
}

function getClipboard(): Clipboard | undefined {
  return typeof navigator !== "undefined" ? navigator.clipboard : undefined;
}

function canUseClipboardItemWrite(clipboard: Clipboard | undefined): clipboard is Clipboard {
  return (
    clipboard !== undefined &&
    typeof clipboard.write === "function" &&
    typeof ClipboardItem !== "undefined"
  );
}

function copyTextWithExecCommand(text: string): boolean {
  if (
    typeof document === "undefined" ||
    typeof document.execCommand !== "function" ||
    !document.body
  ) {
    return false;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  try {
    textarea.focus();
    textarea.select();
    return document.execCommand("copy");
  } finally {
    textarea.remove();
  }
}

export function writeToolcraftPngToClipboard(
  blobPromise: Promise<Blob>,
): Promise<void> {
  let hasRenderError = false;
  let renderError: unknown;
  const trackedBlobPromise = blobPromise.catch((error: unknown) => {
    hasRenderError = true;
    renderError = error;
    throw error;
  });
  // Prevent unhandled rejections if clipboard write fails before awaiting trackedBlobPromise.
  void trackedBlobPromise.catch(() => {});

  const clipboard = getClipboard();
  if (!canUseClipboardItemWrite(clipboard)) {
    return trackedBlobPromise.then(() => {
      throw new ToolcraftArtifactExportError(copyPngFailure);
    });
  }

  let writeAttempt: Promise<void>;
  try {
    // Initiate ClipboardItem write synchronously to preserve browser user activation (e.g. Safari).
    writeAttempt = clipboard.write([
      new ClipboardItem({ "image/png": trackedBlobPromise }),
    ]);
  } catch (syncError) {
    return trackedBlobPromise.then(async (blob) => {
      try {
        await clipboard.write([new ClipboardItem({ "image/png": blob })]);
      } catch (fallbackError) {
        throw normalizeToolcraftExportError(fallbackError ?? syncError, copyPngFailure);
      }
    });
  }

  return writeAttempt.catch(async (error: unknown) => {
    if (hasRenderError) {
      throw renderError;
    }

    let blob: Blob;
    try {
      blob = await trackedBlobPromise;
    } catch (awaitedRenderError) {
      throw awaitedRenderError;
    }

    if (error instanceof TypeError) {
      try {
        await clipboard.write([new ClipboardItem({ "image/png": blob })]);
        return;
      } catch (fallbackError) {
        throw normalizeToolcraftExportError(fallbackError, copyPngFailure);
      }
    }

    throw normalizeToolcraftExportError(error, copyPngFailure);
  });
}

export function writeToolcraftSvgToClipboard(
  sourcePromise: Promise<string>,
): Promise<void> {
  let hasRenderError = false;
  let renderError: unknown;
  const trackedMarkupPromise = sourcePromise
    .then(stripToolcraftSvgXmlDeclaration)
    .catch((error: unknown) => {
      hasRenderError = true;
      renderError = error;
      throw error;
    });
  void trackedMarkupPromise.catch(() => {});

  const clipboard = getClipboard();

  const writeFallback = async (initialError?: unknown): Promise<void> => {
    let markup: string;
    try {
      markup = await trackedMarkupPromise;
    } catch (awaitedRenderError) {
      throw awaitedRenderError;
    }

    if (clipboard && typeof clipboard.writeText === "function") {
      try {
        await clipboard.writeText(markup);
        return;
      } catch (writeTextError) {
        if (copyTextWithExecCommand(markup)) {
          return;
        }
        throw normalizeToolcraftExportError(writeTextError, copySvgFailure);
      }
    }

    if (copyTextWithExecCommand(markup)) {
      return;
    }

    throw normalizeToolcraftExportError(
      initialError ?? new ToolcraftArtifactExportError(copySvgFailure),
      copySvgFailure,
    );
  };

  if (canUseClipboardItemWrite(clipboard)) {
    const textBlobPromise = trackedMarkupPromise.then(
      (markup) => new Blob([markup], { type: "text/plain" }),
    );
    void textBlobPromise.catch(() => {});

    try {
      // Write raw <svg ...> text/plain synchronously so Safari preserves user gesture activation,
      // Figma pastes native vector layers, and AI agents receive clean SVG markup.
      return clipboard
        .write([new ClipboardItem({ "text/plain": textBlobPromise })])
        .catch((error: unknown) => {
          if (hasRenderError) {
            throw renderError;
          }
          return writeFallback(error);
        });
    } catch (syncError) {
      return writeFallback(syncError);
    }
  }

  return writeFallback();
}
