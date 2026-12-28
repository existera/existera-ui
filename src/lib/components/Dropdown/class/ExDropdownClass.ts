import type { Size } from "../../../types/Types";

export const DropdownItemSizeClass: Record<Size, string> = {
  xs: "h-[var(--height-xs)] gap-2 whitespace-nowrap rounded-[var(--radius-xs)] px-[var(--padding-x-xs)] text-xs",
  sm: "gap-2 rounded-[var(--radius-sm)] px-2 py-1 text-sm",
  md: "gap-2 rounded-md px-3 py-2 text-sm",
  lg: "gap-2.5 rounded-lg px-3.5 py-2.5 text-base",
};

export const DropdownIconSizeClass: Record<Size, string> = {
  xs: "[&>svg]:size-3",
  sm: "[&>svg]:size-3.5",
  md: "[&>svg]:size-4",
  lg: "[&>svg]:size-4.5",
};
