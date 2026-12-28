"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ExExplorerItemProps } from "./props/ExExplorerItemProps";
import { ExplorerSizeClass } from "./class/ExExplorerItemClass";
import type { ExContextMenuItem, ExContextMenuPosition } from "../ContextMenu/props/ExContextMenuProps";
import { cn } from "../../utils/Utils";
import { dragMoveClass, useExDragMove } from "../../utils/useExDragMove";
import { ArrowDownToLine, ExternalLink, Move, Share2, SquarePen, Trash2 } from "lucide-react";
import { FileIcon } from "./ExIconResolver";
import ExContextMenu from "../ContextMenu/ExContextMenu";
import ExFolderIcon from "./ExFolderIcon";

/** iOS has no "contextmenu" event, so a long press opens the menu. */
const LONG_PRESS_MS = 500;

export default function ExExplorerItem({
  id,
  hexColor,
  size = "md",
  folderIcon,
  name,
  type,
  url,
  selected,
  file,
  menu: customMenu,
  onClick,
  onDoubleClick,
  onContextMenu,
  onRename,
  onMove,
  onShare,
  onDownload,
  onDelete,
  dragItems,
  dragLabel,
  onDropItems,
  canDrop,
}: ExExplorerItemProps) {
  const drag = useExDragMove({ dragItems, dragLabel, onDropItems, canDrop });
  const [menuAt, setMenuAt] = useState<ExContextMenuPosition | null>(null);

  const sizing = ExplorerSizeClass[size];
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const menuItems: ExContextMenuItem[] = customMenu ?? [
    { label: "Open", icon: <ExternalLink />, onSelect: () => onClick?.(id) },
    { label: "Rename", icon: <SquarePen />, onSelect: () => onRename?.(id) },
    { label: "Move", icon: <Move />, onSelect: () => onMove?.(id) },
    { label: "Share", icon: <Share2 />, onSelect: () => onShare?.(id) },
    { label: "Download", icon: <ArrowDownToLine />, onSelect: () => onDownload?.(id) },
    { label: "Delete", icon: <Trash2 />, color: "danger", onSelect: () => onDelete?.(id) },
  ];
  const hasMenu = menuItems.length > 0;
  const target = url ? id : (file ?? id);

  const openMenu = (x: number, y: number) => {
    triggerRef.current?.focus({ preventScroll: true });
    setMenuAt({ x, y });
  };

  const handleContextMenu = (event: React.MouseEvent) => {
    onContextMenu?.(id, event);
    if (!hasMenu) return;
    event.preventDefault();
    event.stopPropagation();
    openMenu(event.clientX, event.clientY);
  };

  const longPress = useRef<ReturnType<typeof setTimeout>>(undefined);
  const longPressed = useRef(false);
  const cancelLongPress = () => clearTimeout(longPress.current);
  useEffect(() => cancelLongPress, []);

  const startLongPress = (event: React.TouchEvent) => {
    longPressed.current = false;
    if (!hasMenu || event.touches.length > 1) return cancelLongPress();
    const { clientX, clientY } = event.touches[0];
    longPress.current = setTimeout(() => {
      longPressed.current = true;
      openMenu(clientX, clientY);
    }, LONG_PRESS_MS);
  };

  const endLongPress = (event: React.TouchEvent) => {
    cancelLongPress();
    // Without the click that would follow, the menu stays open and the item is not opened.
    if (longPressed.current) event.preventDefault();
  };

  const formatFileName = (name: string, maxBaseLength = sizing.nameLength) => {
    const lastDot = name.lastIndexOf(".");
    const hasExt = lastDot !== -1 && lastDot !== 0 && lastDot !== name.length - 1;
    const ext = hasExt ? name.slice(lastDot) : "";
    const base = hasExt ? name.slice(0, lastDot) : name;
    if (base.length <= maxBaseLength) return name;
    const startLength = Math.max(4, Math.floor(maxBaseLength * 0.6));
    const start = base.slice(0, startLength);
    return `${start}... ${ext}`;
  };

  return (
    <>
      <button
        {...drag.dragProps}
        type="button"
        ref={triggerRef}
        aria-haspopup={hasMenu ? "menu" : undefined}
        aria-expanded={hasMenu ? menuAt !== null : undefined}
        aria-controls={menuAt ? menuId : undefined}
        aria-pressed={selected}
        onKeyDown={(event) => {
          if (!hasMenu) return;
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            onContextMenu?.(id, event);
            const rect = event.currentTarget.getBoundingClientRect();
            openMenu(rect.left, rect.bottom);
          }
        }}
        onClick={(event) => onClick?.(target, event)}
        onDoubleClick={(event) => onDoubleClick?.(target, event)}
        onContextMenu={handleContextMenu}
        onTouchStart={startLongPress}
        onTouchMove={cancelLongPress}
        onTouchCancel={cancelLongPress}
        onTouchEnd={endLongPress}
        className={cn(
          "flex flex-col items-center justify-start h-fit",
          sizing.item,
          "px-1 py-2",
          "rounded-lg",
          "text-center",
          "gap-1.5",
          "cursor-pointer select-none [-webkit-touch-callout:none]",
          "transition-colors",
          "hover:shadow-sm active:shadow-sm",
          selected ? "bg-primary-soft" : menuAt ? "bg-muted/30" : "hover:bg-muted/10 active:bg-muted/10",
          dragMoveClass(drag),
        )}>
        <div className="flex items-center justify-center" style={{ height: sizing.icon }}>
          {type === "folder" && !url ? (
            <ExFolderIcon color={hexColor} width={sizing.folder} height={sizing.folder} icon={folderIcon} />
          ) : (
            <FileIcon name={name} type={type} url={url} file={file} size={sizing.file} className="h-full w-full" />
          )}
        </div>

        <span className="w-full line-clamp-2 wrap-break-word select-none" title={name}>
          {formatFileName(name)}
        </span>
      </button>

      <ExContextMenu id={menuId} position={menuAt} items={menuItems} onClose={() => setMenuAt(null)} aria-label={`Actions for ${name}`} />
    </>
  );
}
