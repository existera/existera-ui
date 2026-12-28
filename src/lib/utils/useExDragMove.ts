"use client";

import { useState, useSyncExternalStore } from "react";
import type { DragEvent, PointerEvent } from "react";

export interface ExDragMoveProps {
  /** Lets it be dragged: the ids that move along, so all selected ones when the item is selected. */
  dragItems?: string[];
  /** Shown at the pointer while dragging, such as "3 items"; without it the browser shows the element itself. */
  dragLabel?: string;
  /** Lets items be dropped here. What is dragged can never be dropped on itself. */
  onDropItems?: (ids: string[]) => void;
  /** Refuses some items, such as those that are already here. */
  canDrop?: (ids: string[]) => boolean;
}

/** Marks the drag as ours; files from the computer have the type "Files". */
const TYPE = "application/x-existera-items";

// A browser has one drag at a time, so items and targets need no common parent.
let dragged: string[] = [];
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const setDragged = (ids: string[]) => {
  dragged = ids;
  listeners.forEach((listener) => listener());
};

const endDrag = () => {
  window.removeEventListener("dragend", endDrag, true);
  window.removeEventListener("pointermove", endDrag, true);
  if (dragged.length) setDragged([]);
};

const showLabel = (event: DragEvent, text: string) => {
  const label = document.createElement("div");
  label.textContent = text;
  label.className =
    "fixed -top-96 left-0 max-w-60 truncate rounded-md bg-primary-solid px-3 py-1.5 text-xs font-medium text-primary-foreground";
  document.body.append(label);
  event.dataTransfer.setDragImage(label, -12, -12);
  setTimeout(() => label.remove());
};

/**
 * Moves items by dragging them onto a folder. Spread `dragProps` on the element; `dragging` and `over` tell how to
 * draw it. Dragging needs a mouse, so also offer the move in a menu for touch and keyboard.
 */
export function useExDragMove({ dragItems, dragLabel, onDropItems, canDrop }: ExDragMoveProps) {
  const [entered, setEntered] = useState(false);
  const active = useSyncExternalStore(
    subscribe,
    () => dragged.length > 0,
    () => false,
  );
  // Selected items share one list of ids, so the first one stands for all.
  const dragging = active && !!dragItems?.length && dragged.includes(dragItems[0]);
  const draggable = !!dragItems?.length;

  const accepts = () => !!onDropItems && dragged.length > 0 && !dragging && (canDrop?.(dragged) ?? true);

  const dragProps = {
    ...(draggable && {
      draggable: true,
      // On touch screens a long press opens the menu instead.
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        event.currentTarget.draggable = event.pointerType !== "touch";
      },
      onDragStart: (event: DragEvent<HTMLElement>) => {
        event.stopPropagation();
        event.dataTransfer.setData(TYPE, "1");
        event.dataTransfer.effectAllowed = "move";
        if (dragLabel) showLabel(event, dragLabel);
        // An element that was removed meanwhile sends no "dragend", but the pointer only moves again after a drag.
        window.addEventListener("dragend", endDrag, true);
        window.addEventListener("pointermove", endDrag, true);
        // Chrome cancels the drag when the element changes before its picture is taken.
        setTimeout(() => setDragged(dragItems));
      },
    }),
    ...(onDropItems && {
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (!accepts()) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "move";
        setEntered(true);
      },
      onDragLeave: (event: DragEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setEntered(false);
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        setEntered(false);
        if (!accepts()) return;
        event.preventDefault();
        event.stopPropagation();
        const ids = dragged;
        endDrag();
        onDropItems(ids);
      },
    }),
  };

  return { dragProps, dragging, over: active && entered };
}

/** How the library draws an item that is dragged, and a folder that would receive it. */
export const dragMoveClass = ({ dragging, over }: { dragging: boolean; over: boolean }) =>
  over ? "bg-primary-soft outline-2 -outline-offset-2 outline-primary" : dragging ? "opacity-50" : "";
