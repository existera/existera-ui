import type { ReactNode } from "react";
import { cn } from "../../utils/Utils";

export interface ExChoiceTextProps {
  /** Shown next to the box, centered on the first line of the label. */
  icon?: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  error?: string;
}

/** What stands next to the box of ExCheckbox and ExRadio. */
export default function ExChoiceText({
  icon,
  label,
  description,
  error,
  textClass,
  labelId,
  descriptionId,
  errorId,
}: ExChoiceTextProps & { textClass: string; labelId: string; descriptionId?: string; errorId?: string }) {
  return (
    <>
      {icon && (
        <span aria-hidden="true" className={cn(textClass, "flex h-[1.25em] shrink-0 items-center text-muted")}>
          {icon}
        </span>
      )}
      {(label || description || error) && (
        <span className="min-w-0 flex-1">
          {label && (
            <span id={labelId} className={cn("block leading-tight", textClass, "font-medium", error ? "text-danger" : "text-foreground")}>
              {label}
            </span>
          )}
          {description && (
            <span id={descriptionId} className="mt-1 block text-xs leading-relaxed text-muted">
              {description}
            </span>
          )}
          {error && (
            <span id={errorId} className="mt-1 block text-xs leading-relaxed text-danger">
              {error}
            </span>
          )}
        </span>
      )}
    </>
  );
}
