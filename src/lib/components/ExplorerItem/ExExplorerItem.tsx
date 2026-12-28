"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ExExplorerItemProps } from "./props/ExExplorerItemProps";
import { ExplorerSizeClass } from "./class/ExExplorerItemClass";
import type { ExExplorerMenuItem, MenuState } from "./types/ExExplorerItemType";
import { cn } from "../../utils/Utils";
import { ArrowDownToLine, ExternalLink, Move, Share2, SquarePen, Trash2 } from "lucide-react";
import { FileIcon } from "./ExIconResolver";
import ExButton from "../Button/ExButton";
import ExFolderIcon from "./ExFolderIcon";

const MENU_MARGIN = 8;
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
  onRename,
  onMove,
  onShare,
  onDownload,
  onDelete,
}: ExExplorerItemProps) {
  const [menu, setMenu] = useState<MenuState>({
    open: false,
    x: 0,
    y: 0,
  });

  const sizing = ExplorerSizeClass[size];
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const menuItems: ExExplorerMenuItem[] = customMenu ?? [
    { label: "Open", icon: <ExternalLink />, onSelect: () => onClick?.(id) },
    { label: "Rename", icon: <SquarePen />, onSelect: () => onRename?.(id) },
    { label: "Move", icon: <Move />, onSelect: () => onMove?.(id) },
    { label: "Share", icon: <Share2 />, onSelect: () => onShare?.(id) },
    { label: "Download", icon: <ArrowDownToLine />, onSelect: () => onDownload?.(id) },
    { label: "Delete", icon: <Trash2 />, color: "danger", onSelect: () => onDelete?.(id) },
  ];
  const hasMenu = menuItems.length > 0;

  const openMenu = (x: number, y: number) => setMenu({ open: true, x, y });

  const closeMenu = () => {
    setMenu((prev) => ({
      ...prev,
      open: false,
    }));
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (!hasMenu) return;
    e.preventDefault();
    e.stopPropagation();
    openMenu(e.clientX, e.clientY);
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

  // The menu's size depends on its entries, so it is moved into the window once it can be measured.
  useLayoutEffect(() => {
    const element = menuRef.current;
    if (!menu.open || !element) return;
    const fit = (wanted: number, room: number) => `${Math.max(MENU_MARGIN, Math.min(wanted, room - MENU_MARGIN))}px`;
    element.style.left = fit(menu.x, window.innerWidth - element.offsetWidth);
    element.style.top = fit(menu.y, window.innerHeight - element.offsetHeight);
  }, [menu]);

  useEffect(() => {
    if (!menu.open) return;

    menuRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target)) return;
      closeMenu();
    };

    const handleDocumentContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      openMenu(e.clientX, e.clientY);
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleDocumentClick);
    document.addEventListener("contextmenu", handleDocumentContextMenu);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
      document.removeEventListener("contextmenu", handleDocumentContextMenu);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menu.open]);

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        aria-haspopup={hasMenu ? "menu" : undefined}
        aria-expanded={hasMenu ? menu.open : undefined}
        aria-controls={menu.open ? menuId : undefined}
        onKeyDown={(event) => {
          if (!hasMenu) return;
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            const rect = event.currentTarget.getBoundingClientRect();
            openMenu(rect.left, rect.bottom);
          }
        }}
        onClick={() => onClick?.(url ? id : (file ?? id))}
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
          "hover:bg-muted/10 active:bg-muted/10 hover:shadow-sm active:shadow-sm",
          (selected || menu.open) && "bg-muted/30",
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

      {menu.open && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`Actions for ${name}`}
          onKeyDown={(event) => {
            const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
            const index = items.indexOf(document.activeElement as HTMLButtonElement);
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? items.length - 1
                    : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
              items[next]?.focus();
            } else if (event.key === "Tab") closeMenu();
          }}
          className={cn(
            "fixed z-99999",
            "w-max min-w-30 grid gap-1",
            "max-h-[calc(100vh-16px)] overflow-y-auto",
            "rounded-lg border border-border",
            "ex-glass bg-panel",
            "shadow-xl",
            "p-1",
          )}>
          {menuItems.map(({ label, icon, color = "secondary", separator, onSelect }) => (
            <Fragment key={label}>
              {separator && <div role="separator" className="mx-1 border-t border-border" />}
              <ExButton
                role="menuitem"
                tabIndex={-1}
                type="button"
                variant="text"
                size="xs"
                fit={false}
                textAlign="between"
                color={color}
                className="shrink-0"
                rightIcon={icon && <span aria-hidden="true" className="ml-3 [&>svg]:size-3">{icon}</span>}
                onClick={() => {
                  onSelect();
                  closeMenu();
                }}>
                {label}
              </ExButton>
            </Fragment>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}
