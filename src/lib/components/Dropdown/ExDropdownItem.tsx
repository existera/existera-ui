"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../utils/Utils";
import { DropdownIconSizeClass, DropdownItemSizeClass } from "./class/ExDropdownClass";
import { useExDropdown } from "./ExDropdownProps";

const itemColor = {
  default: { text: "", hover: "hover:bg-surface-2" },
  warning: { text: "text-warning", hover: "hover:bg-warning-soft" },
  danger: { text: "text-danger", hover: "hover:bg-danger-soft" },
};

type Props = {
  children: ReactNode;
  /** "danger" is for entries that delete or remove something, "warning" for ones to think about first. */
  color?: "default" | "warning" | "danger";
  /** For a menu that picks one of several: a check marks the chosen item. Leave it out for actions. */
  selected?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onClick?: () => void;
  onSelect?: () => void;
  disabled?: boolean;
  value?: string;
  id?: string;
};

export default function ExDropdownItem({
  children,
  color = "default",
  selected,
  leftIcon,
  rightIcon,
  onClick,
  onSelect,
  disabled = false,
  value,
  id,
}: Props) {
  const { size, registerMenuItem, unregisterMenuItem, close } = useExDropdown();

  const itemRef = useRef<HTMLDivElement>(null);
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
          close();
          onClick?.();
          onSelect?.();
        }
        break;
    }
  };

  const handleClick = () => {
    if (!disabled) {
      close();
      onClick?.();
      onSelect?.();
    }
  };

  useEffect(() => {
    const el = itemRef.current;
    if (el) {
      registerMenuItem(el as HTMLDivElement);
      return () => {
        unregisterMenuItem(el as HTMLDivElement);
      };
    }
  }, [id, registerMenuItem, unregisterMenuItem]);

  return (
    <div
      id={id}
      ref={itemRef}
      data-value={value}
      role={selected === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      className={cn(
        "flex w-full cursor-pointer items-center transition-colors",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        DropdownItemSizeClass[size],
        itemColor[color].text,
        disabled ? "cursor-not-allowed opacity-50" : itemColor[color].hover,
      )}
    >
      {leftIcon && <span aria-hidden="true" className={cn("shrink-0", DropdownIconSizeClass[size])}>{leftIcon}</span>}
      {children}
      {rightIcon && <span aria-hidden="true" className={cn("ml-auto shrink-0 pl-2", DropdownIconSizeClass[size])}>{rightIcon}</span>}
      {/* Takes its room in every item, so the menu keeps its width. */}
      {selected !== undefined && (
        <span aria-hidden="true" className={cn("ml-auto shrink-0 pl-2", DropdownIconSizeClass[size], !selected && "invisible")}>
          <Check />
        </span>
      )}
    </div>
  );
}