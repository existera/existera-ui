import { createContext, type ReactNode } from "react";

import type { ToastPosition, ToastType } from "../types/ExToastType";

export type ToastLayout = "stack" | "overlap";

export interface ToastItemProps {
  id: string;
  title?: string;
  description?: string;
  content?: ReactNode;
  /** A button in the toast, such as Undo. The toast closes when it is pressed. */
  action?: { label: string; onClick: () => void };

  type: ToastType;
  duration?: number;

  position?: ToastPosition;
  layout?: ToastLayout;
}

export interface ExToastProps {
  toast: ToastItemProps;
  onClose: (id: string) => void;
}

export interface ToastContextType {
  /** Returns the id, which `close` takes. */
  show: (toast: Omit<ToastItemProps, "id">) => string;
  close: (id: string) => void;
}

export interface ExToastProviderProps {
  children: ReactNode;
}

export const ToastContext = createContext<ToastContextType | null>(null);
