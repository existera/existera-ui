import type { MouseEventHandler, ReactNode } from "react";
import type { ExDragMoveProps } from "../../../utils/useExDragMove";
import type { TableSize, TableVariant } from "../types/ExTableType";

export interface ExTableProps {
  size?: TableSize;
  variant?: TableVariant;
  expandMode?: "single" | "multiple";
  children?: ReactNode;
  "aria-label"?: string;
}

export interface ExTableContextValue {
  variant: TableVariant;
  expandMode: "single" | "multiple";
  expandedRows: Set<string>;
  toggleRow: (id: string) => void;
}

export interface ExTableExpandProps {
  children?: ReactNode;
}

export interface ExTableRowProps extends ExDragMoveProps {
  id?: string;
  expandable?: boolean;
  /** Marks the row as selected; leave it out when rows cannot be selected. */
  selected?: boolean;
  /** Clicks on buttons and links in the row arrive here as well. */
  onClick?: MouseEventHandler<HTMLTableRowElement>;
  onDoubleClick?: MouseEventHandler<HTMLTableRowElement>;
  onContextMenu?: MouseEventHandler<HTMLTableRowElement>;
  children?: ReactNode;
}
