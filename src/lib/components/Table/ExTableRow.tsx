"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useContext,
} from "react";
import { ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ExTableExpand from "./ExTableExpand";
import ExTableHeader from "./ExTableHeader";
import { ExTableContext, ExTableExpanderContext } from "./ExTableContext";
import type { ExTableRowProps } from "./props/ExTableProps";
import type { TableExpandElement } from "./types/ExTableType";
import { cn } from "../../utils/Utils";
import { dragMoveClass, useExDragMove } from "../../utils/useExDragMove";

export default function ExTableRow({
  id,
  expandable = false,
  selected,
  onClick,
  onDoubleClick,
  onContextMenu,
  dragItems,
  dragLabel,
  onDropItems,
  canDrop,
  children,
}: ExTableRowProps) {
  const drag = useExDragMove({ dragItems, dragLabel, onDropItems, canDrop });
  const table = useContext(ExTableContext);
  const open = id ? (table?.expandedRows.has(id) ?? false) : false;
  const items = Children.toArray(children).filter((child) => isValidElement(child));
  const expand = items.find((child): child is TableExpandElement => child.type === ExTableExpand);
  // Each of these is one cell: an ExTableCell, an ExTableHeader, or a component that renders one.
  const cells = items.filter((child) => child !== expand);
  const isHeaderRow = cells.length > 0 && cells.every((cell) => cell.type === ExTableHeader);

  const expander = (
    <motion.button
      type="button"
      aria-expanded={open}
      aria-label={open ? "Hide details" : "Show details"}
      // The click goes on to the row, which toggles the details.
      className="-m-1.5 shrink-0 cursor-pointer rounded-xs p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      animate={{ rotate: open ? 90 : 0 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
    >
      <ChevronRight size={12} aria-hidden="true" />
    </motion.button>
  );

  return (
    <Fragment>
      <tr
        {...drag.dragProps}
        role="row"
        aria-selected={selected}
        className={cn(
          "border-b border-border",
          !isHeaderRow && expandable && "cursor-pointer transition-colors",
          selected
            ? "bg-primary-soft"
            : table.variant === "transparent"
            ? "bg-transparent"
            : cn("bg-surface-2", open ? "bg-surface-3" : "hover:bg-surface-3"),
          dragMoveClass(drag),
        )}
        onDoubleClick={onDoubleClick}
        onContextMenu={onContextMenu}
        onClick={(event) => {
          onClick?.(event);
          if (!isHeaderRow && expandable && id) {
            table?.toggleRow(id);
          }
        }}
      >
        {cells.map((cell, index) =>
          isHeaderRow || !expandable || index !== 0 ? (
            cell
          ) : (
            <ExTableExpanderContext.Provider key={cell.key} value={expander}>
              {cell}
            </ExTableExpanderContext.Provider>
          ),
        )}
      </tr>

      <AnimatePresence initial={false}>
        {!isHeaderRow && expandable && open && expand && (
          <tr className="border-b border-border" role="row">
            <td colSpan={cells.length} className="p-0">
              <motion.div
                initial={{
                  height: 0,
                  opacity: 0,
                }}
                animate={{
                  height: "auto",
                  opacity: 1,
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                }}
                transition={{
                  duration: 0.2,
                  ease: "easeInOut",
                }}
                className={cn("overflow-hidden p-4", table.variant === "transparent" ? "bg-transparent" : "bg-surface-2")}
              >
                {expand.props.children}
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </Fragment>
  );
}
