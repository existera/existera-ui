"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../utils/Utils";
import ExButton from "../Button/ExButton";
import { useRegisterModalPortal } from "../Modal/context/ExModalContext";
import type { ExContextMenuProps } from "./props/ExContextMenuProps";

const MARGIN = 8;

/** A menu at a point of the window. What had the focus gets it back after Escape, Tab or a choice. */
export default function ExContextMenu({ id, position, items, onClose, "aria-label": label }: ExContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const registerPortalRef = useRegisterModalPortal<HTMLDivElement>();
  const attachMenu = useCallback(
    (menu: HTMLDivElement | null) => {
      menuRef.current = menu;
      return registerPortalRef(menu);
    },
    [registerPortalRef],
  );
  const openerRef = useRef<Element | null>(null);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!position || !menu) return;
    // Its size depends on the entries, so it is moved into the window once it can be measured.
    const fit = (wanted: number, room: number) => `${Math.max(MARGIN, Math.min(wanted, room - MARGIN))}px`;
    menu.style.left = fit(position.x, window.innerWidth - menu.offsetWidth);
    menu.style.top = fit(position.y, window.innerHeight - menu.offsetHeight);
    if (!menu.contains(document.activeElement)) openerRef.current = document.activeElement;
    menu.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [position]);

  useEffect(() => {
    if (!position) return;
    const dismissOutside = (event: Event) => {
      if (!menuRef.current?.contains(event.target as Node)) onCloseRef.current();
    };
    const dismiss = () => onCloseRef.current();
    document.addEventListener("pointerdown", dismissOutside, true);
    document.addEventListener("contextmenu", dismissOutside, true);
    document.addEventListener("focusin", dismissOutside);
    // The event of a scroll that ended just before the menu opened arrives before the next frame.
    const frame = requestAnimationFrame(() => window.addEventListener("scroll", dismissOutside, true));
    window.addEventListener("resize", dismiss);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", dismissOutside, true);
      document.removeEventListener("contextmenu", dismissOutside, true);
      document.removeEventListener("focusin", dismissOutside);
      window.removeEventListener("scroll", dismissOutside, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [position]);

  if (!position || items.length === 0) return null;

  const close = () => {
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus({ preventScroll: true });
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const last = buttons.length - 1;
    const letter = event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.altKey && !event.metaKey;
    let next: HTMLButtonElement | undefined;

    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      return close();
    }
    if (event.key === "ArrowDown") next = buttons[index === last ? 0 : index + 1];
    else if (event.key === "ArrowUp") next = buttons[index <= 0 ? last : index - 1];
    else if (event.key === "Home") next = buttons[0];
    else if (event.key === "End") next = buttons[last];
    else if (letter) next = buttons.find((button) => button.textContent?.toLowerCase().startsWith(event.key.toLowerCase()));
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  // React sends the events of a portal on to the parents of the component, which are not what was clicked.
  const keepInside = (event: React.MouseEvent) => event.stopPropagation();

  return createPortal(
    <div
      ref={attachMenu}
      id={id}
      role="menu"
      aria-label={label}
      style={{ left: position.x, top: position.y }}
      className={cn(
        "fixed z-99999",
        "w-max min-w-30 max-w-[calc(100vw-16px)] grid gap-1",
        "max-h-[calc(100vh-16px)] overflow-y-auto",
        "rounded-lg border border-border",
        "ex-glass bg-panel",
        "shadow-xl",
        "p-1",
      )}
      onClick={keepInside}
      onDoubleClick={keepInside}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onKeyDown={handleKeyDown}>
      {items.map(({ label, icon, color = "secondary", separator, onSelect }) => (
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
            className="min-h-6 shrink-0 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:-outline-offset-2"
            rightIcon={icon && <span aria-hidden="true" className="ml-3 [&>svg]:size-3">{icon}</span>}
            onClick={() => {
              close();
              onSelect();
            }}>
            {label}
          </ExButton>
        </Fragment>
      ))}
    </div>,
    document.body,
  );
}
