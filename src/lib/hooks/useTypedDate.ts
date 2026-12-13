import { useLayoutEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { parseDate } from "../components/DatePicker/utils/parseDate";

export type TypedDateFormat = "DD-MM-YYYY" | "YYYY-MM-DD";

const GROUPS: Record<TypedDateFormat, number[]> = {
  "DD-MM-YYYY": [2, 2, 4],
  "YYYY-MM-DD": [4, 2, 2],
};

export const TYPED_DATE_LENGTH = 10;

/** Formats digits as the date format, adding a separator only once the next part starts. */
export function maskDate(raw: string, format: TypedDateFormat): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  const parts: string[] = [];
  let index = 0;
  for (const size of GROUPS[format]) {
    if (index >= digits.length) break;
    parts.push(digits.slice(index, index + size));
    index += size;
  }
  return parts.join("-");
}

function caretAfterDigits(masked: string, count: number) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (/\d/.test(masked[i]) && ++seen === count) return i + 1;
  }
  return masked.length;
}

export interface DateLimits {
  format: TypedDateFormat;
  startDate?: string;
  endDate?: string;
  disabledDate?: string[];
}

/** True when the value is a real date in the format, inside the limits and not disabled. */
export function isDateAllowed(value: string, { format, startDate, endDate, disabledDate }: DateLimits) {
  const date = parseDate(value, format);
  if (!date) return false;
  const min = parseDate(startDate, format);
  const max = parseDate(endDate, format);
  if (min && date < min) return false;
  if (max && date > max) return false;
  return !disabledDate?.includes(value);
}

/**
 * Lets a date input be typed while keeping the format: digits only, separators
 * inserted automatically, and a value is committed only when it is a complete,
 * allowed date. Anything else reverts to the last committed value on blur.
 */
export function useTypedDate({
  value,
  format,
  enabled,
  isValid,
  onCommit,
}: {
  value: string;
  format: TypedDateFormat;
  enabled: boolean;
  isValid: (value: string) => boolean;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const caret = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (caret.current === null || !inputRef.current) return;
    if (document.activeElement === inputRef.current) inputRef.current.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const display = draft ?? value;
  const incomplete = draft !== null && draft !== "" && draft.length < TYPED_DATE_LENGTH;
  const invalid = draft !== null && draft.length === TYPED_DATE_LENGTH && !isValid(draft);

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!enabled) return;
    const input = e.currentTarget;
    inputRef.current = input;
    const raw = input.value;
    const digitsBeforeCaret = raw.slice(0, input.selectionStart ?? raw.length).replace(/\D/g, "").length;
    const masked = maskDate(raw, format);
    caret.current = caretAfterDigits(masked, digitsBeforeCaret);

    if (masked === "") {
      setDraft(null);
      if (value !== "") onCommit("");
      return;
    }
    if (masked.length === TYPED_DATE_LENGTH && isValid(masked)) {
      setDraft(null);
      if (masked !== value) onCommit(masked);
      return;
    }
    setDraft(masked);
  };

  /** Drops an unfinished or invalid entry and shows the last committed value again. */
  const revert = () => setDraft(null);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!enabled || draft === null) return false;
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      revert();
      return true;
    }
    return false;
  };

  return {
    value: display,
    editing: draft !== null,
    invalid,
    incomplete,
    onChange,
    onKeyDown,
    revert,
  };
}
