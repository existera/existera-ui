"use client";

import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useContext,
  useMemo,
} from "react";
import { ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ExTableCell from "./ExTableCell";
import ExTableExpand from "./ExTableExpand";
import ExTableHeader from "./ExTableHeader";
import { ExTableContext } from "./ExTableContext";
import type { ExTableRowProps } from "./props/ExTableProps";
import type { TableElement, TableExpandElement } from "./types/ExTableType";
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
  const items = Children.toArray(children);
  const cells = useMemo(
    () =>
      items.filter(
        (child): child is TableElement =>
          isValidElement(child) &&
          (child.type === ExTableCell || child.type === ExTableHeader),
      ),
    [items],
  );
  const expand = useMemo(
    () =>
      items.find(
        (child): child is TableExpandElement =>
          isValidElement(child) && child.type === ExTableExpand,
      ),
    [items],
  );
  const isHeaderRow =
    cells.length > 0 && cells.every((cell) => cell.type === ExTableHeader);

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
        {cells.map((cell, index) => {
          if (
            isHeaderRow ||
            !expandable ||
            index !== 0 ||
            cell.type === ExTableHeader
          ) {
            return cloneElement(cell, {
              key: index,
            });
          }
          return cloneElement(cell, {
            key: index,
            children: (
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  aria-expanded={open}
                  aria-label={open ? "Hide details" : "Show details"}
                  // The click goes on to the row, which toggles the details.
                  className="-m-1.5 shrink-0 cursor-pointer rounded-xs p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  animate={{
                    rotate: open ? 90 : 0,
                  }}
                  transition={{
                    duration: 0.2,
                    ease: "easeInOut",
                  }}
                >
                  <ChevronRight size={12} aria-hidden="true" />
                </motion.button>

                {cell.props.children}
              </div>
            ),
          });
        })}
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
