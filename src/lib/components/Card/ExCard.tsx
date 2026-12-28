"use client";

import clsx from "clsx";
import type { ExCardProps } from "./props/ExCardProps";

export default function ExCard({ children, className }: ExCardProps) {
  return (
    <section
      className={clsx(
        "ex-glass-panel w-full rounded-xl border border-border bg-panel-thin p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}