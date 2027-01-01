"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";

import type { ExToastProps } from "./props/ExToastProps";
import { cn } from "../../utils/Utils";
import ExButton from "../Button/ExButton";

const ICONS = {
  default: null,
  success: { Icon: CircleCheck, color: "text-success" },
  danger: { Icon: CircleAlert, color: "text-danger" },
  warning: { Icon: TriangleAlert, color: "text-warning" },
  info: { Icon: Info, color: "text-primary" },
} as const;

export default function ExToast({ toast, onClose }: ExToastProps) {
  const icon = ICONS[toast.type];
  const closesByItself = !!toast.duration && toast.duration > 0;

  return (
    <div
      className={cn(
        "ex-glass group relative flex w-full items-center gap-2.5 rounded-xl bg-panel px-3.5 py-3",
        "shadow-[0_0_1px_rgba(0,0,0,0.12),0_10px_32px_rgba(0,0,0,0.12)]",
        "dark:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12),0_10px_32px_rgba(0,0,0,0.45)]",
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose(toast.id);
      }}
      role="status"
      aria-live={toast.type === "danger" ? "assertive" : "polite"}
      aria-atomic="true">
      {icon && <icon.Icon size={20} aria-hidden="true" className={cn("shrink-0", icon.color)} />}

      <div className={cn("min-w-0 flex-1 text-sm leading-snug wrap-break-word text-foreground", !toast.action && "pr-6")}>
        {toast.content ?? (
          <>
            {toast.title && <h4 className="font-semibold">{toast.title}</h4>}
            {toast.description && <p className="mt-0.5 text-foreground/80">{toast.description}</p>}
          </>
        )}
      </div>

      {toast.action && (
        <ExButton
          size="xs"
          variant="outline"
          color="secondary"
          className="mr-7 shrink-0"
          onClick={() => {
            toast.action?.onClick();
            onClose(toast.id);
          }}>
          {toast.action.label}
        </ExButton>
      )}

      <button
        type="button"
        onClick={() => onClose(toast.id)}
        className={cn(
          "absolute top-1/2 right-3 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full",
          "bg-foreground/10 text-foreground/70 transition-opacity hover:bg-foreground/15 hover:text-foreground",
          "focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          // Banners that leave on their own stay clean until the pointer is over them.
          closesByItself && "opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100",
        )}
        aria-label={`Dismiss notification: ${toast.title || "notification"}`}>
        <X size={13} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
