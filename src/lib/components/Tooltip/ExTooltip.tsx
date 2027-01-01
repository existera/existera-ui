"use client";

import { useState, useRef, useEffect, useLayoutEffect, useCallback, Fragment, useId, isValidElement, cloneElement, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { cn, usePrefersReducedMotion } from "../../utils/Utils";
import type { ExTooltipProps } from "./props/ExTooltipProps";

/** The least room between the tooltip and the edge of the window. */
const EDGE = 8;
const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

// Focus that follows Tab navigation shows the tooltip; focus restored by a closing
// flyout or modal (after Escape, Enter or a click) does not.
let focusFromNavigation = false;
let navigationTracking = false;

function trackNavigation() {
  if (navigationTracking || typeof document === "undefined") return;
  navigationTracking = true;
  document.addEventListener("keydown", (e) => { focusFromNavigation = e.key === "Tab"; }, true);
  document.addEventListener("pointerdown", () => { focusFromNavigation = false; }, true);
}

export default function ExTooltip({
  content,
  children,
  position = "top",
  align = "center",
  delay = 200,
  clickable = false,
  className,
  contentClassName,
}: ExTooltipProps) {
  const tooltipId = useId();
  const childElement = isValidElement<HTMLAttributes<HTMLElement>>(children) && children.type !== Fragment ? children : null;
  const childIsControl = childElement && (typeof childElement.type !== "string" || ["button", "a", "input", "select", "textarea"].includes(childElement.type) || (childElement.props.tabIndex ?? -1) >= 0);
  const [open, setOpen] = useState(false);
  // `side` is `position`, or the opposite one where that has no room; `shift` keeps the tooltip off the window's edge.
  const [{ top, left, side, shift }, setPlacement] = useState({ top: 0, left: 0, side: position, shift: 0 });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  const wrapperRef = useRef<HTMLSpanElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(trackNavigation, []);

  // After a press on the trigger the tooltip stays hidden until the pointer leaves it,
  // so clicking a button (for example one that opens a flyout) does not bring it back.
  const suppressedRef = useRef(false);

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const hide = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setOpen(false);
  }, []);

  // Watches the pointer while suppressed. Position is used instead of mouseleave because an
  // overlay covering the trigger fires mouseleave although the pointer has not moved.
  const releaseRef = useRef<(() => void) | null>(null);
  const suppress = () => {
    suppressedRef.current = true;
    if (releaseRef.current) return;
    const onMove = (e: PointerEvent) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      const inside = rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (inside) return;
      suppressedRef.current = false;
      releaseRef.current?.();
    };
    document.addEventListener("pointermove", onMove, true);
    releaseRef.current = () => {
      document.removeEventListener("pointermove", onMove, true);
      releaseRef.current = null;
    };
  };
  useEffect(() => () => releaseRef.current?.(), []);

  /** Keyboard focus keeps the tooltip open; focus left behind by a mouse click does not. */
  const hasKeyboardFocus = () => {
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !wrapperRef.current?.contains(active)) return false;
    try {
      return active.matches(":focus-visible");
    } catch {
      return true;
    }
  };

  const updatePosition = useCallback(() => {
    if (!wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const gap = 10;
    const width = tooltipRef.current?.offsetWidth ?? 0;
    const height = tooltipRef.current?.offsetHeight ?? 0;
    const room = { top: rect.top, bottom: window.innerHeight - rect.bottom, left: rect.left, right: window.innerWidth - rect.right };
    const needed = (position === "top" || position === "bottom" ? height : width) + gap + EDGE;
    const side = room[position] < needed && room[OPPOSITE[position]] >= needed ? OPPOSITE[position] : position;

    let top = 0;
    let left = 0;

    if (side === "top" || side === "bottom") {
      if (align === "start") {
        left = rect.left - 11;
      } else if (align === "center") {
        left = rect.left + rect.width / 2;
      } else {
        left = rect.right + 11;
      }

      top = side === "top" ? rect.top - gap : rect.bottom + gap + 2;

      if (side === "top") {
        top = rect.top - gap - 2;
      }
    }

    if (side === "left" || side === "right") {
      if (align === "start") {
        top = rect.top;
      } else if (align === "center") {
        top = rect.top + rect.height / 2;
      } else {
        top = rect.bottom;
      }

      left = side === "left" ? rect.left - gap : rect.right + gap;
    }

    let shift = 0;
    if (side === "top" || side === "bottom") {
      const start = align === "start" ? left : align === "center" ? left - width / 2 : left - width;
      shift = Math.max(EDGE, Math.min(start, window.innerWidth - width - EDGE)) - start;
    }

    setPlacement((prev) =>
      prev.side === side && Math.abs(prev.top - top) < 1 && Math.abs(prev.left - left) < 1 && Math.abs(prev.shift - shift) < 1
        ? prev
        : { top, left, side, shift },
    );
  }, [position, align]);

  const startLoop = useCallback(() => {
    if (prefersReducedMotion) return;

    const loop = () => {
      const trigger = wrapperRef.current;
      // Close when the trigger is removed or hidden (for example by a route change).
      if (!trigger?.isConnected || trigger.getClientRects().length === 0) {
        hide();
        return;
      }
      updatePosition();
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  }, [updatePosition, prefersReducedMotion, hide]);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const show = () => {
    if (clickable || suppressedRef.current) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      updatePosition();
      setOpen(true);
    }, delay);
  };

  const toggle = () => {
    if (!clickable) return;

    if (open) {
      setOpen(false);
      return;
    }

    updatePosition();
    setOpen(true);
  };

  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }, []);

  useEffect(() => {
    if (!open) {
      stopLoop();
      return;
    }

    startLoop();

    return () => stopLoop();
  }, [open, startLoop, stopLoop]);

  // Its size is only known once it is there.
  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, content, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;

      if (tooltipRef.current?.contains(target)) return;
      // A press on the trigger is handled by the trigger itself (toggle or suppress).
      if (wrapperRef.current?.contains(target)) return;

      hide();
    };
    // Escape dismisses the tooltip wherever focus is (WCAG 1.4.13).
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", hide);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", hide);
    };
  }, [open, hide]);

  const transform =
    side === "top"
      ? align === "start"
        ? "translate(0, -100%)"
        : align === "center"
          ? "translate(-50%, -100%)"
          : "translate(-100%, -100%)"
      : side === "bottom"
        ? align === "start"
          ? "translate(0, 0)"
          : align === "center"
            ? "translate(-50%, 0)"
            : "translate(-100%, 0)"
        : side === "left"
          ? align === "start"
            ? "translate(-100%, 0)"
            : align === "center"
              ? "translate(-100%, -50%)"
              : "translate(-100%, -100%)"
          : align === "start"
            ? "translate(0, 0)"
            : align === "center"
              ? "translate(0, -50%)"
              : "translate(0, -100%)";

  const arrowBase = "absolute w-0 h-0";

  const arrowClass =
    side === "top"
      ? align === "start"
        ? "bottom-[-6px] left-3 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-neutral-800/90"
        : align === "center"
          ? "bottom-[-6px] left-1/2 -translate-x-1/2 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-neutral-800/90"
          : "bottom-[-6px] right-3 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-neutral-800/90"
      : side === "bottom"
        ? align === "start"
          ? "top-[-6px] left-3 border-l-[6px] border-r-[6px] border-b-[6px] border-l-transparent border-r-transparent border-b-neutral-800/90"
          : align === "center"
            ? "top-[-6px] left-1/2 -translate-x-1/2 border-l-[6px] border-r-[6px] border-b-[6px] border-l-transparent border-r-transparent border-b-neutral-800/90"
            : "top-[-6px] right-3 border-l-[6px] border-r-[6px] border-b-[6px] border-l-transparent border-r-transparent border-b-neutral-800/90"
        : side === "left"
          ? align === "start"
            ? "right-[-6px] top-3 border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-neutral-800/90"
            : align === "center"
              ? "right-[-6px] top-1/2 -translate-y-1/2 border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-neutral-800/90"
              : "right-[-6px] bottom-3 border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-neutral-800/90"
          : align === "start"
            ? "left-[-6px] top-3 border-t-[6px] border-b-[6px] border-r-[6px] border-t-transparent border-b-transparent border-r-neutral-800/90"
            : align === "center"
              ? "left-[-6px] top-1/2 -translate-y-1/2 border-t-[6px] border-b-[6px] border-r-[6px] border-t-transparent border-b-transparent border-r-neutral-800/90"
              : "left-[-6px] bottom-3 border-t-[6px] border-b-[6px] border-r-[6px] border-t-transparent border-b-transparent border-r-neutral-800/90";


  return (
    <>
      <span
        ref={wrapperRef}
        className={cn(
          "inline-flex rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className,
        )}
        onMouseEnter={show}
        onMouseLeave={() => {
          if (clickable || hasKeyboardFocus()) return;
          clearTimer();
          timeoutRef.current = setTimeout(() => setOpen(false), 150);
        }}
        onPointerDown={() => {
          if (clickable) return;
          suppress();
          hide();
        }}
        onFocus={() => {
          if (clickable || suppressedRef.current || !focusFromNavigation || !hasKeyboardFocus()) return;
          clearTimer();
          updatePosition();
          setOpen(true);
        }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide(); }}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
          } else if (clickable && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault(); toggle();
          } else if (!clickable && (e.key === "Enter" || e.key === " ")) {
            // Activating the trigger (e.g. opening a flyout) dismisses its hint.
            hide();
          }
        }}
        tabIndex={childIsControl ? undefined : 0}
        role={!childIsControl && clickable ? "button" : undefined}
        aria-describedby={!childIsControl && open ? tooltipId : undefined}>
        {childIsControl && childElement ? cloneElement(childElement, { "aria-describedby": [childElement.props["aria-describedby"], open ? tooltipId : undefined].filter(Boolean).join(" ") || undefined }) : children}
      </span>

      {open &&
        createPortal(
          <div
            id={tooltipId}
            ref={tooltipRef}
            onMouseEnter={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }}
            onMouseLeave={() => { if (!clickable && !hasKeyboardFocus()) hide(); }}
            className={cn(
              "ex-glass-blur fixed z-99999 w-max max-w-[min(20rem,calc(100vw-1rem))] wrap-break-word rounded-md bg-neutral-800/90 px-2 py-1.5 text-xs text-white shadow-md",
              "will-change-transform",
              "pointer-events-auto",
              contentClassName,
            )}
            style={{
              top,
              left: left + shift,
              transform,
              transition: prefersReducedMotion ? "none" : undefined,
            }}
            role="tooltip"
            aria-hidden={!open}>
            {content}
            <div className={cn(arrowBase, arrowClass)} style={{ transform: `translateX(${-shift}px)` }} />
          </div>,
          document.body,
        )}
    </>
  );
}
