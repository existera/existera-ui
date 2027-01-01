"use client";

import { createContext, type ReactNode } from "react";
import type { ExTableContextValue } from "./props/ExTableProps";

export const ExTableContext = createContext<ExTableContextValue>({
  variant: "default",
  expandMode: "multiple",
  expandedRows: new Set(),
  toggleRow: () => {},
});

ExTableContext.displayName = "ExTableContext";

/** The button that opens the details, for the first cell of an expandable row. */
export const ExTableExpanderContext = createContext<ReactNode>(null);
