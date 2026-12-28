export function isScriptUrl(url: string) {
  try {
    // Parsed like the browser does, so "java\nscript:" and mixed case are recognized too.
    return new URL(url, document.baseURI).protocol === "javascript:";
  } catch {
    return false;
  }
}

/** Opens a new tab, or a window with `features`. Unlike an href, React does not guard window.open against script URLs. */
export function openUrl(url: string, features = "noopener,noreferrer") {
  if (isScriptUrl(url)) return;
  const external = new URL(url, document.baseURI).origin !== window.location.origin;
  // Another site must not get hold of this page through window.opener.
  window.open(url, "_blank", external ? `${features},noopener` : features);
}
