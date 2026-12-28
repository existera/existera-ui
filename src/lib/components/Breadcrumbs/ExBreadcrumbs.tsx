"use client";

import React, { useRef } from "react";
import { Ellipsis } from "lucide-react";
import { cn } from "../../utils/Utils";
import ExButton from "../Button/ExButton";
import ExDropdown from "../Dropdown/ExDropdown";
import type { ExBreadcrumbsProps } from "./props/ExBreadcrumbsProps";
import type { ExBreadcrumbsItemProps } from "./props/ExBreadcrumbsItemProps";

const BreadcrumbsSizeMap = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-md",
  lg: "text-lg",
};

/** On one line only long names give way, so a short one is never cut off to make room for them. */
const isShort = ({ props }: React.ReactElement<ExBreadcrumbsItemProps>) =>
  typeof props.children !== "string" || props.children.length <= 16;

export default function ExBreadcrumbs({
  children,
  size = "md",
  separator = "/",
  color = "default",
  maxItems,
  wrap = true,
}: ExBreadcrumbsProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const items = React.Children.toArray(children).filter((child) =>
    React.isValidElement<ExBreadcrumbsItemProps>(child),
  );
  const last = items.length - 1;
  // The items from 1 up to here are in the "…" menu.
  const hiddenEnd = maxItems && items.length > maxItems ? items.length - Math.max(maxItems - 1, 1) : 1;
  const divider = (
    <span aria-hidden="true" className="shrink-0 text-muted">
      {separator}
    </span>
  );

  /** Clicks the item itself, which knows how to navigate; it is only hidden. */
  const follow = (index: number) =>
    listRef.current?.querySelector<HTMLElement>(`:scope > [data-index="${index}"] > :first-child`)?.click();

  return (
    <nav aria-label="breadcrumb" className="min-w-0">
      <ol
        ref={listRef}
        className={cn("flex items-center gap-2 select-none", wrap ? "flex-wrap" : "whitespace-nowrap", BreadcrumbsSizeMap[size])}>
        {items.map((item, index) => (
          <React.Fragment key={item.key}>
            {index === 1 && hiddenEnd > 1 && (
              <li className="inline-flex shrink-0 items-center gap-2">
                <ExDropdown size="sm">
                  <ExDropdown.Trigger>
                    <ExButton type="button" variant="text" color="secondary" size="xs" iconOnly aria-label="Show hidden items">
                      <Ellipsis size={14} aria-hidden="true" />
                    </ExButton>
                  </ExDropdown.Trigger>
                  <ExDropdown.Content>
                    {items.slice(1, hiddenEnd).map((hidden, offset) => (
                      <ExDropdown.Item key={hidden.key} leftIcon={hidden.props.icon} onSelect={() => follow(offset + 1)}>
                        {hidden.props.children}
                      </ExDropdown.Item>
                    ))}
                  </ExDropdown.Content>
                </ExDropdown>
                {divider}
              </li>
            )}
            <li
              data-index={index}
              hidden={index > 0 && index < hiddenEnd}
              className={cn("inline-flex min-w-0 items-center gap-2 [&[hidden]]:hidden", !wrap && isShort(item) && "shrink-0")}>
              {React.cloneElement(item, { active: index === last, color })}
              {index < last && divider}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}
