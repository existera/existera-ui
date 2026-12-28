"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../utils/Utils";
import { DropdownIconSizeClass, DropdownItemSizeClass } from "./class/ExDropdownClass";
import { useExDropdown } from "./ExDropdownProps";

type Props = {
  children: ReactNode;
  /** "danger" is for entries that delete or remove something. */
  color?: "default" | "danger";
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
      role="menuitem"
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      className={cn(
        "flex w-full cursor-pointer items-center transition-colors",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        DropdownItemSizeClass[size],
        color === "danger" && "text-danger",
        disabled ? "cursor-not-allowed opacity-50" : color === "danger" ? "hover:bg-danger-soft" : "hover:bg-surface-2",
      )}
    >
      {leftIcon && <span aria-hidden="true" className={cn("shrink-0", DropdownIconSizeClass[size])}>{leftIcon}</span>}
      {children}
      {rightIcon && <span aria-hidden="true" className={cn("ml-auto shrink-0 pl-2", DropdownIconSizeClass[size])}>{rightIcon}</span>}
    </div>
  );
}