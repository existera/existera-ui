import type { ReactNode } from "react";

export type ExContextMenuItem = {
  label: string;
  icon?: ReactNode;
  color?: "secondary" | "warning" | "danger";
  /** Draws a line above this entry. */
  separator?: boolean;
  onSelect: () => void;
};

export type ExContextMenuPosition = { x: number; y: number };

export interface ExContextMenuProps {
  id?: string;
  /** Where the menu opens, such as `clientX` and `clientY` of a right click; `null` closes it. */
  position: ExContextMenuPosition | null;
  items: ExContextMenuItem[];
  onClose: () => void;
  "aria-label": string;
}
