import { useRootPreference } from "./useRootPreference";

/** "solid" paints opaque panels; "glass" makes them translucent and blurs what is behind them. */
export type Material = "solid" | "glass";

const MATERIAL = { name: "material", values: ["solid", "glass"], base: "solid" } as const;

/**
 * Reads and switches the panel material. Combines with `useExTheme` and
 * `useExPalette`. `defaultMaterial` applies when the user has not chosen one yet.
 */
export default function useExMaterial(defaultMaterial: Material = "solid") {
  const { value, setValue, resetValue } = useRootPreference<Material>(MATERIAL, defaultMaterial);

  return { material: value, setMaterial: setValue, resetMaterial: resetValue };
}
