import type { ReactNode } from "react";

export interface ExTreeViewItemData {
  id: string;
  name: string | null;
  /** The name of a built-in icon; null for an icon of your own. */
  icon: string | null;
}

export interface ExTreeViewItemProps {
  id?: string;
  name?: string;
  /** The name of a built-in icon ("folder", "file"…), or an icon of your own, in its own color. */
  icon?: ReactNode;
  total?: number;
  children?: ReactNode;
  defaultOpen?: boolean;
  onClick?: (item: ExTreeViewItemData) => void;
  /** The right-click menu holds the actions that are given; without any there is no menu. */
  onEdit?: (item: ExTreeViewItemData) => void;
  onMove?: (item: ExTreeViewItemData) => void;
  onDelete?: (item: ExTreeViewItemData) => void;
  "aria-label"?: string;
}
