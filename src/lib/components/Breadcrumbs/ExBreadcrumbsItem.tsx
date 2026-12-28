"use client";

import type { MouseEvent } from "react";
import { cn } from "../../utils/Utils";
import { dragMoveClass, useExDragMove } from "../../utils/useExDragMove";
import { isScriptUrl, openUrl } from "../../utils/openUrl";
import type { ExBreadcrumbsItemProps } from "./props/ExBreadcrumbsItemProps";

export default function ExBreadcrumbsItem({
  as: Component = "a",
  to,
  href,
  navigate,
  openMode = "self",
  active = false,
  color = "default",
  icon,
  className,
  children,
  onClick,
  onDropItems,
  canDrop,
  ...props
}: ExBreadcrumbsItemProps) {
  const drag = useExDragMove({ onDropItems, canDrop });
  const finalHref = href || to || "#";
  const colorClass = active
    ? color === "default"
      ? "text-primary font-medium"
      : "font-medium"
    : "text-muted hover:text-foreground transition-colors";
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    if (active) return;
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (navigate && to && !isScriptUrl(to)) {
      e.preventDefault();
      navigate(to);
      return;
    }
    switch (openMode) {
      case "tab":
        e.preventDefault();
        openUrl(finalHref);
        break;

      case "window":
        e.preventDefault();
        openUrl(finalHref, "popup=yes,width=1200,height=800");
        break;

      case "self":
      default:
        break;
    }
  };
  const content = (
    <span className="inline-flex min-w-0 items-center gap-1">
      {icon && <span className="shrink-0 [&>svg]:size-4">{icon}</span>}
      <span className="min-w-0 overflow-hidden text-ellipsis">{children}</span>
    </span>
  );
  if (active) {
    return (
      <span
        aria-current="page"
        className={cn("inline-flex min-w-0 items-center", colorClass, className)}
      >
        {content}
      </span>
    );
  }
  const Comp = Component;
  return (
    <Comp
      href={Comp === "a" ? finalHref : undefined}
      to={to}
      onClick={handleClick}
      className={cn(
        "inline-flex min-w-0 items-center cursor-pointer",
        colorClass,
        drag.over && "rounded-sm",
        dragMoveClass(drag),
        className,
      )}
      {...drag.dragProps}
      {...props}
    >
      {content}
    </Comp>
  );
}
