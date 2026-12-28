import type { ReactNode } from "react";
import type { ExTreeViewSize } from "../types/ExTreeViewType";

export interface ExTreeViewProps {
  size?: ExTreeViewSize;
  children?: ReactNode;
  /** The `id` of the selected item, for a tree controlled from outside; null selects nothing. */
  selected?: string | null;
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
