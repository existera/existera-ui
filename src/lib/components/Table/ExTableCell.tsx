"use client";

import type { ReactNode } from "react";
import { cn } from "../../utils/Utils";

/** `className` styles the cell itself: "align-middle", "w-full max-w-0" to cut off long text, "max-sm:hidden". */
export default function ExTableCell({
  textAlign = "left",
  className,
  children,
}: {
  textAlign?: "left" | "right";
  className?: string;
  children?: ReactNode;
}) {
  return <td className={cn(textAlign === "left" ? "text-left" : "text-right", "px-3 py-2 align-top", className)}>{children}</td>;
}
