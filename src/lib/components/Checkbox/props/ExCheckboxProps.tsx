import type { ExFormFieldProps } from "../../../types/Form";
import type { ExChoiceTextProps } from "../../Choice/ExChoiceText";

export interface ExCheckboxProps extends ExFormFieldProps<HTMLInputElement>, ExChoiceTextProps {
  id?: string;
  value?: string;
  onChange?: (checked: boolean) => void;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  radius?: "default" | "full";
  size?: "xs" | "sm" | "md" | "lg";
  onChecked?: (checked: boolean) => void;
  /** "center" suits a label of one line; the default keeps the box at the first line of a longer one. */
  align?: "start" | "center";
  /** Styles the whole clickable area, such as "min-h-9 rounded-lg px-2 hover:bg-surface-3". */
  className?: string;
}
