import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import type { ExDragMoveProps } from "../../../utils/useExDragMove";
import type { ExExplorerItemSize, ExExplorerMenuItem } from "../types/ExExplorerItemType";

export interface ExExplorerItemProps extends ExDragMoveProps {
  id: string;
  name: string;
  type: string;
  hexColor?: string;
  size?: ExExplorerItemSize;
  /** A symbol in the middle of a folder, such as a lucide icon. */
  folderIcon?: ReactNode;
  url?: string;
  /** Marks the item as selected; leave it out when items cannot be selected. */
  selected?: boolean;
  file?: File;
  /** Replaces the built-in right-click menu and its callbacks below; an empty list turns the menu off. */
  menu?: ExExplorerMenuItem[];
  /** The event tells which keys were held (Ctrl, Shift); it is missing when the built-in "Open" entry was chosen. */
  onClick?: (id: string | File, event?: MouseEvent<HTMLButtonElement>) => void;
  onDoubleClick?: (id: string | File, event: MouseEvent<HTMLButtonElement>) => void;
  /** Runs before the menu opens by a right click or the keyboard, for example to select the item. */
  onContextMenu?: (id: string, event: MouseEvent | KeyboardEvent) => void;
  onRename?: (id: string) => void;
  onMove?: (id: string) => void;
  onShare?: (id: string) => void;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
}
