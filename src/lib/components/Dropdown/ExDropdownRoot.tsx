"use client";
import { useEffect, useRef, useState, useCallback, useId, type ReactNode } from "react";
import type { Size } from "../../types/Types";
import { ExDropdownCtx, type ExDropdownAlign } from "./ExDropdownProps.js";

type Props = {
  children: ReactNode;
  defaultAlign?: ExDropdownAlign;
  disabled?: boolean;
  /** The size of the items; "xs" matches the right-click menus of ExExplorerItem and ExTreeView. */
  size?: Size;
};
export default function ExDropdownRoot({ children, defaultAlign = "left", disabled = false, size = "md" }: Props) {
  const baseId = useId();
  const [menuId, setMenuId] = useState(baseId + "-menu");
  const [triggerId, setTriggerId] = useState(baseId + "-trigger");
  const [open, setOpen] = useState(false);
  const [arrowKeyNavigation, setArrowKeyNavigation] = useState(false);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const menuItemsRef = useRef<Array<HTMLDivElement | null>>([]);
  const pendingFocus = useRef<"first" | "last" | null>(null);
  const items = useCallback(() => Array.from(contentRef.current?.querySelectorAll<HTMLDivElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? [])
    .filter(item => item.closest('[role="menu"]') === contentRef.current), []);
  const focusTrigger = useCallback(() => {
    const trigger = triggerRef.current;
    (trigger?.querySelector<HTMLElement>('[data-dropdown-trigger]') ?? trigger)?.focus();
  }, []);
  const close = useCallback(() => { focusTrigger(); setOpen(false); setArrowKeyNavigation(false); pendingFocus.current = null; }, [focusTrigger]);
  const toggle = () => { if (!disabled) { pendingFocus.current = "first"; setOpen(v => !v); } };
  const setContentRef = useCallback((el: HTMLDivElement | null) => { contentRef.current = el; }, []);
  const registerMenuItem = useCallback((el: HTMLDivElement | null) => { if (el && !menuItemsRef.current.includes(el)) menuItemsRef.current.push(el); }, []);
  const unregisterMenuItem = useCallback((el: HTMLDivElement | null) => { menuItemsRef.current = menuItemsRef.current.filter(item => item !== el); }, []);
  useEffect(() => {
    if (!open) return;
    const list = items();
    // The menu still sits at the top of the page here: it is positioned a frame later.
    (pendingFocus.current === "last" ? list.at(-1) : list[0])?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [open, items]);
  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || e.defaultPrevented) return;
    if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    pendingFocus.current = e.key === "ArrowUp" ? "last" : "first";
    setArrowKeyNavigation(true);
    if (open) { const list = items(); (pendingFocus.current === "last" ? list.at(-1) : list[0])?.focus(); }
    setOpen(true);
  };
  const handleContentKeyDown = (e: React.KeyboardEvent) => {
    if (e.defaultPrevented) return;
    const target = e.target as Element;
    // A calendar or menu opened from in here is a portal, whose keys arrive here as well.
    if (!contentRef.current?.contains(target)) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Tab") {
      // With fields in the menu, Tab goes on to them.
      if (!contentRef.current.querySelector("input, select, textarea, button, a[href]")) close();
      return;
    }
    if (target.closest("input, select, textarea, [contenteditable]")) return;
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLDivElement);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
      const next = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (index + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
      list[next]?.focus();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") {
      const ordered = [...list.slice(index + 1), ...list.slice(0, index + 1)];
      const match = ordered.find(item => item.textContent?.trim().toLocaleLowerCase().startsWith(e.key.toLocaleLowerCase()));
      if (match) { e.preventDefault(); match.focus(); }
    }
  };
  const insideEvent = useRef<Event | null>(null);
  const keepOpenFor = useCallback((e: React.SyntheticEvent) => { insideEvent.current = e.nativeEvent; }, []);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (insideEvent.current === e) return;
      if (triggerRef.current?.contains(e.target as Node) || contentRef.current?.contains(e.target as Node)) return;
      setOpen(false); setArrowKeyNavigation(false);
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("focusin", outside);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("focusin", outside); };
  }, [open]);
  return <ExDropdownCtx.Provider value={{ size, open: open && !disabled, setOpen, toggle, close, disabled, align: defaultAlign, keepOpenFor,
    menuId, triggerId, setMenuId, setTriggerId, arrowKeyNavigation, setArrowKeyNavigation,
    triggerRef, contentRef, setContentRef, registerMenuItem, unregisterMenuItem, menuItemsRef, handleTriggerKeyDown, handleContentKeyDown }}>{children}</ExDropdownCtx.Provider>;
}
