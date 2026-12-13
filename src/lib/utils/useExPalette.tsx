import { useCallback, useEffect, useSyncExternalStore } from "react";

/** "default" uses the brand colors; "neutral" uses black/white brand colors. */
export type Palette = "default" | "neutral";

const STORAGE_KEY = "palette";
const PALETTE_EVENT = "ex-palette-change";

function readStoredPalette(): Palette | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "neutral" || value === "default" ? value : null;
  } catch {
    return null;
  }
}

function applyPalette(palette: Palette) {
  if (typeof document === "undefined") return;

  const html = document.documentElement;

  if (palette === "default") {
    delete html.dataset.palette;
  } else {
    html.dataset.palette = palette;
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  window.addEventListener("storage", callback);
  window.addEventListener(PALETTE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PALETTE_EVENT, callback);
  };
}

/**
 * Reads and switches the color palette. Works alongside `useExTheme`: the palette
 * picks the colors, the theme picks light or dark. `defaultPalette` applies when
 * the user has not chosen one yet.
 */
export default function useExPalette(defaultPalette: Palette = "default") {
  const palette = useSyncExternalStore(
    subscribe,
    () => readStoredPalette() ?? defaultPalette,
    () => defaultPalette,
  );

  useEffect(() => {
    applyPalette(palette);
  }, [palette]);

  const setPalette = useCallback((value: Palette) => {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage can be unavailable (private mode); the palette still applies for this page.
    }

    applyPalette(value);
    window.dispatchEvent(new Event(PALETTE_EVENT));
  }, []);

  const resetPalette = useCallback(() => {
    if (typeof window === "undefined") return;

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore unavailable storage.
    }

    applyPalette(defaultPalette);
    window.dispatchEvent(new Event(PALETTE_EVENT));
  }, [defaultPalette]);

  return { palette, setPalette, resetPalette };
}
