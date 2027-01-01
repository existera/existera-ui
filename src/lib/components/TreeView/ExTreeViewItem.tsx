"use client";

import { Children, useId, useRef, useState } from "react";
import {
  Archive,
  ChevronRight,
  Database,
  File,
  FileCode,
  FileImage,
  FileText,
  Folder,
  Globe,
  Layers,
  Move,
  Package,
  Settings,
  SquarePen,
  Trash2,
} from "lucide-react";
import type { ReactNode } from "react";
import ExContextMenu from "../ContextMenu/ExContextMenu";
import type { ExContextMenuPosition } from "../ContextMenu/props/ExContextMenuProps";
import { RadiusSizeClass } from "../../styles/Radius";
import { cn } from "../../utils/Utils";
import { useTreeView } from "./context/ExTreeViewContext";
import { TreeViewSizeClass, TreeViewTotalSizeClass } from "./class/ExTreeViewClass";
import type { ExTreeViewItemProps } from "./props/ExTreeViewItemProps";

const itemIcons = new Map<string, ReactNode>([
  ["folder", <Folder />],
  ["file", <File />],
  ["file-text", <FileText />],
  ["file-code", <FileCode />],
  ["file-image", <FileImage />],
  ["archive", <Archive />],
  ["database", <Database />],
  ["globe", <Globe />],
  ["layers", <Layers />],
  ["package", <Package />],
  ["settings", <Settings />],
]);

export default function ExTreeViewItem({
  id,
  name,
  icon,
  total,
  children,
  defaultOpen = false,
  onClick,
  onEdit,
  onMove,
  onDelete,
  "aria-label": ariaLabel,
}: ExTreeViewItemProps) {
  const generatedId = useId();
  const { size, selected, select } = useTreeView();
  const [open, setOpen] = useState(defaultOpen);
  const branch = Children.toArray(children).length > 0;
  const label = ariaLabel?.trim() || name?.trim() || "Unnamed item";
  const totalId = `${generatedId}-total`;
  const itemId = id ?? generatedId;
  const iconName = typeof icon === "string" ? icon : null;
  const renderedIcon = iconName ? (itemIcons.get(iconName) ?? <File />) : icon;
  const item = { id: itemId, name: name ?? null, icon: iconName };
  const actions = [
    { label: "Edit", icon: <SquarePen />, color: "secondary", callback: onEdit },
    { label: "Move", icon: <Move />, color: "secondary", callback: onMove },
    { label: "Delete", icon: <Trash2 />, color: "danger", callback: onDelete },
  ] as const;
  const menuItems = actions.flatMap(({ callback, ...entry }) => (callback ? [{ ...entry, onSelect: () => callback(item) }] : []));
  const hasMenu = menuItems.length > 0;
  const menuId = `${generatedId}-menu`;
  const itemRef = useRef<HTMLLIElement>(null);
  const [menuAt, setMenuAt] = useState<ExContextMenuPosition | null>(null);
  const openMenu = (x: number, y: number) => {
    itemRef.current?.focus();
    select(itemId);
    setMenuAt({ x, y });
  };

  return (
    <li
      ref={itemRef}
      id={itemId}
      role="treeitem"
      tabIndex={-1}
      aria-label={label}
      aria-describedby={total != null ? totalId : undefined}
      aria-expanded={branch ? open : undefined}
      aria-selected={selected === itemId}
      aria-haspopup={hasMenu ? "menu" : undefined}
      aria-controls={menuAt ? menuId : undefined}
      className="min-w-0 list-none outline-none [&:focus-visible>div]:outline-2 [&:focus-visible>div]:outline-offset-2 [&:focus-visible>div]:outline-foreground"
      onClick={(event) => {
        event.stopPropagation();
        event.currentTarget.focus();
        onClick?.(item);
        select(itemId);
        if (branch) setOpen((value) => !value);
      }}
      onContextMenu={(event) => {
        event.stopPropagation();
        if (!hasMenu) return;
        event.preventDefault();
        openMenu(event.clientX, event.clientY);
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
        const element = event.currentTarget;
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
          if (!hasMenu) return;
          event.preventDefault();
          event.stopPropagation();
          const bounds = element.firstElementChild?.getBoundingClientRect() ?? element.getBoundingClientRect();
          openMenu(bounds.left, bounds.bottom);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          event.stopPropagation();
          if (branch && !open) setOpen(true);
          else if (branch) element.querySelector<HTMLLIElement>('[role="group"] > [role="treeitem"]')?.focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          event.stopPropagation();
          if (branch && open) setOpen(false);
          else element.parentElement?.closest<HTMLLIElement>('[role="treeitem"]')?.focus();
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          element.click();
        }
      }}>
      <div
        className={cn(
          "flex min-w-0 cursor-pointer items-center hover:bg-surface-2",
          RadiusSizeClass[size],
          TreeViewSizeClass[size],
          selected === itemId && "bg-primary/15 font-semibold hover:bg-primary/20 dark:bg-primary/35 dark:hover:bg-primary/40",
        )}>
        <span aria-hidden="true" data-tree-arrow className="flex size-4 shrink-0 items-center">
          {branch && <ChevronRight className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-90")} />}
        </span>
        {renderedIcon && (
          <span aria-hidden="true" className="flex size-4 shrink-0 items-center [&>svg]:size-full">
            {renderedIcon}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate" title={name?.trim() || "Unnamed item"}>
          {name?.trim() || "Unnamed item"}
        </span>
        {total != null && (
          <span
            id={totalId}
            className={cn(
              "inline-grid aspect-square shrink-0 place-items-center rounded-full bg-surface-4 font-medium leading-none text-foreground tabular-nums",
              TreeViewTotalSizeClass[size],
            )}>
            <span className="sr-only">Total: </span>
            {total}
          </span>
        )}
      </div>
      {branch && (
        <ul role="group" hidden={!open} className="my-1 ml-4 list-none space-y-1 border-l border-border pl-3">
          {children}
        </ul>
      )}
      <ExContextMenu id={menuId} position={menuAt} items={menuItems} onClose={() => setMenuAt(null)} aria-label={`${label} actions`} />
    </li>
  );
}
