import type { ExFormFieldProps } from "../../../types/Form";
import type { Radius, Size, State } from "../../../types/Types";

/** Dates and times are local, as "YYYY-MM-DDTHH:mm": the value of `<input type="datetime-local">`. */
export interface ExDateTimePickerProps extends ExFormFieldProps<HTMLInputElement> {
  id?: string;
  value?: string;
  /** Initial date and time when value is omitted. */
  defaultValue?: string;
  /** Called with a complete date and time, or with an empty string once one of them is gone. */
  onChange?: (value: string) => void;
  /** Earlier days cannot be chosen; an earlier time on the same day shows the error state. */
  min?: string;
  max?: string;
  /** How the date is shown; the value keeps its own format. */
  format?: "DD-MM-YYYY" | "YYYY-MM-DD";
  placeholder?: string;
  disabled?: boolean;
  state?: State;
  size?: Size;
  radius?: Radius;
}
