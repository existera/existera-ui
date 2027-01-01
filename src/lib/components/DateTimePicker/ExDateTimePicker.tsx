"use client";

import { useState } from "react";
import { useNativeField } from "../../hooks/useNativeField";
import ExDatePicker from "../DatePicker/ExDatePicker";
import ExInputOperator from "../InputOperator/ExInputOperator";
import ExTimeSelector from "../TimeSelector/ExTimeSelector";
import type { ExDateTimePickerProps } from "./props/ExDateTimePickerProps";

type Parts = { date: string; time: string };

const split = (value = ""): Parts => ({ date: value.slice(0, 10), time: value.slice(11, 16) });

/** A date and a time in one field. */
export default function ExDateTimePicker({
  id,
  name,
  form,
  value,
  defaultValue = "",
  onChange,
  min = "",
  max = "",
  format = "DD-MM-YYYY",
  placeholder,
  disabled = false,
  readOnly = false,
  state = "default",
  size = "md",
  radius = "default",
  "aria-label": label,
  "aria-invalid": ariaInvalid,
  ...dateProps
}: ExDateTimePickerProps) {
  const [internal, setInternal] = useState(defaultValue);
  /** A date still without its time, or the other way around. */
  const [draft, setDraft] = useState<Parts | null>(null);
  const current = value ?? internal;
  const parts = (!current && draft) || split(current);

  const hiddenRef = useNativeField<HTMLInputElement>(undefined, () => {
    setInternal(defaultValue);
    setDraft(null);
  });

  const change = (next: Parts) => {
    const complete = !!next.date && !!next.time;
    setDraft(complete ? null : next);
    const nextValue = complete ? `${next.date}T${next.time}` : "";
    if (nextValue === current) return;
    setInternal(nextValue);
    onChange?.(nextValue);
  };

  // Turns "YYYY-MM-DD" into the shown format and back.
  const convert = (date: string) => (format === "YYYY-MM-DD" ? date : date.split("-").reverse().join("-"));
  const outside = !!current && ((!!min && current < min) || (!!max && current > max));
  const shownState = outside ? "error" : state;

  return (
    <div role="group" aria-label={label} className="w-full">
      <input ref={hiddenRef} type="hidden" name={name} form={form} value={current} disabled={disabled} />
      <ExInputOperator size={size} radius={radius} disabled={disabled} state={shownState}>
        <ExDatePicker
          {...dateProps}
          id={id}
          form={form}
          aria-label={label && `${label} date`}
          aria-invalid={ariaInvalid ?? (shownState === "error" || undefined)}
          // The field shows one icon for its state, next to the time.
          state="default"
          format={format}
          placeholder={placeholder}
          readOnly={readOnly}
          startDate={convert(split(min).date)}
          endDate={convert(split(max).date)}
          value={convert(parts.date)}
          onChange={(date) => change({ date: convert(date), time: date && parts.time })}
        />
        <ExTimeSelector
          aria-label={label}
          aria-invalid={ariaInvalid}
          form={form}
          readOnly={readOnly}
          value={parts.time}
          onChange={(time) => change({ ...parts, time })}
        />
      </ExInputOperator>
    </div>
  );
}
