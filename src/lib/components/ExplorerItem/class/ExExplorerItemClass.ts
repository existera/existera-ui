import type { ExExplorerItemSize } from "../types/ExExplorerItemType";

/** Follows the outline of the icon or preview, not its box. */
export const ExplorerIconShadowClass = "drop-shadow-[0_3px_4px_rgba(0,0,0,0.28)]";

/** Width and text of an item, the pixel sizes of its icon, and how much of a long name is kept. */
export const ExplorerSizeClass: Record<
  ExExplorerItemSize,
  { item: string; icon: number; folder: number; file: number; nameLength: number }
> = {
  xs: { item: "w-16 text-xs", icon: 36, folder: 48, file: 42, nameLength: 8 },
  sm: { item: "w-19 text-xs", icon: 52, folder: 68, file: 60, nameLength: 10 },
  md: { item: "w-22 text-xs", icon: 68, folder: 90, file: 80, nameLength: 12 },
  lg: { item: "w-32 text-sm", icon: 100, folder: 132, file: 118, nameLength: 16 },
};
