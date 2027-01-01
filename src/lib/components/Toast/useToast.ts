"use client";

import { useContext, type ReactNode } from "react";
import { ToastContext, type ToastContextType } from "./props/ExToastProps";
import type { ToastType } from "./types/ExToastType";

const helper =
  (show: ToastContextType["show"], type: ToastType, defaultTitle: string) =>
  (description: string, title = defaultTitle, duration = 3000, content?: ReactNode) =>
    show({ title, description, duration, type, content });

/** Every way to show a toast returns its id, for `close`. */
export default function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ExToastProvider.");
  }

  const { show, close } = context;
  return {
    show,
    close,
    success: helper(show, "success", "Success"),
    error: helper(show, "danger", "Error"),
    warning: helper(show, "warning", "Warning"),
    info: helper(show, "info", "Information"),
  };
}
