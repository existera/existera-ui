import type { ExFormFieldProps } from "../../../types/Form";
import type { ReactNode } from "react";
import type {
  DatePickerRadius,
  DatePickerSize,
  DatePickerState,
} from "../types/ExDatePickerType";

export interface ExDatePickerProps extends ExFormFieldProps<HTMLInputElement> {
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  value?: string;
  /** Initial date when value is omitted. */
  defaultValue?: string;
  children?: ReactNode;
  debounce?: number;
  state?: DatePickerState;
  size?: DatePickerSize;
  radius?: DatePickerRadius;
  loading?: boolean;
  clearable?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  format?: "DD-MM-YYYY" | "YYYY-MM-DD";
  /**
   * Allow typing the date. Digits are masked to `format`, and a value is applied only
   * once it is a complete date inside the limits; otherwise it reverts on blur. Default true.
   */
  typeable?: boolean;
  disabledDate?: string[];
  startDate?: string;
  endDate?: string;
  onType?: (value: string) => void;
  /** Called immediately for selection and reset. An empty string means no date. */
  onChange?: (value: string) => void;
}
