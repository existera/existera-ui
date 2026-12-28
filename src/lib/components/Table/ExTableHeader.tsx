"use client";

import { useContext, type ReactNode } from "react";
import { ExTableContext } from "./ExTableContext";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { cn } from "../../utils/Utils";

export default function ExTableHeader({
  sortable = false,
  sortDirection,
  onSort,
  textAlign = "left",
  className,
  children,
}: {
  sortable?: boolean;
  sortDirection?: "asc" | "desc";
  onSort?: () => void;
  textAlign?: "left" | "right";
  className?: string;
  children?: ReactNode;
}) {
  const { variant } = useContext(ExTableContext);
  const Icon =
    sortDirection === "asc"
      ? ChevronUp
      : sortDirection === "desc"
        ? ChevronDown
        : ChevronsUpDown;

  return (
    <th
      scope="col"
      className={cn(
        textAlign === "left" ? "text-left" : "text-right",
        "px-3 py-2 font-medium border-b border-border",
        variant === "transparent" ? "bg-transparent" : "bg-surface-2",
        className,
      )}
      role="columnheader"
      aria-sort={
        !sortable
          ? undefined
          : sortDirection === "asc"
            ? "ascending"
            : sortDirection === "desc"
              ? "descending"
              : "none"
      }
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "inline-flex items-center gap-2 hover:text-primary transition-colors cursor-pointer",
            textAlign === "right" && "ml-auto",
          )}
        >
          <span>{children}</span>
          <Icon size={14} strokeWidth={2} />
        </button>
      ) : (
        children
      )}
    </th>
  );
}
