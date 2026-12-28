import type { ReactNode } from "react";
import type { ExExplorerItemSize, ExExplorerMenuItem } from "../types/ExExplorerItemType";

export interface ExExplorerItemProps {
  id: string;
  name: string;
  type: string;
  hexColor?: string;
  size?: ExExplorerItemSize;
  /** A symbol in the middle of a folder, such as a lucide icon. */
  folderIcon?: ReactNode;
  url?: string;
  selected?: boolean;
  file?: File;
  /** Replaces the built-in right-click menu and its callbacks below; an empty list turns the menu off. */
  menu?: ExExplorerMenuItem[];
  onClick?: (id: string | File) => void;
  onRename?: (id: string) => void;
  onMove?: (id: string) => void;
  onShare?: (id: string) => void;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
}
