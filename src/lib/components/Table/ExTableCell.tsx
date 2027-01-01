"use client";

import { useContext, type ReactNode } from "react";
import { cn } from "../../utils/Utils";
import { ExTableExpanderContext } from "./ExTableContext";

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
  const expander = useContext(ExTableExpanderContext);
  return (
    <td className={cn(textAlign === "left" ? "text-left" : "text-right", "px-3 py-2 align-top", className)}>
      {expander ? (
        // A table inside the cell must not get the button too.
        <ExTableExpanderContext.Provider value={null}>
          <div className="flex items-center gap-2">
            {expander}
            {children}
          </div>
        </ExTableExpanderContext.Provider>
      ) : (
        children
      )}
    </td>
  );
}
