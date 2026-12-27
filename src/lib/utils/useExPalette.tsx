import { useRootPreference } from "./useRootPreference";

/** "default" uses the brand colors; "neutral" uses black/white brand colors. */
export type Palette = "default" | "neutral";

const PALETTE = { name: "palette", values: ["default", "neutral"], base: "default" } as const;

/**
 * Reads and switches the color palette. Works alongside `useExTheme`: the palette
 * picks the colors, the theme picks light or dark. `defaultPalette` applies when
 * the user has not chosen one yet.
 */
export default function useExPalette(defaultPalette: Palette = "default") {
  const { value, setValue, resetValue } = useRootPreference<Palette>(PALETTE, defaultPalette);

  return { palette: value, setPalette: setValue, resetPalette: resetValue };
}
