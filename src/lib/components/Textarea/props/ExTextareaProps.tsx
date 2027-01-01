import type { ExFormFieldProps } from "../../../types/Form";
import type { InputHTMLAttributes, ReactNode } from "react";
import type {
  TextareaRadius,
  TextareaSize,
  TextareaState,
} from "../types/ExTextareaType";

export interface ExTextareaProps extends ExFormFieldProps<HTMLTextAreaElement> {
  value?: string;
  defaultValue?: string;
  id?: string;
  children?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
  debounce?: number;
  state?: TextareaState;
  size?: TextareaSize;
  radius?: TextareaRadius;
  loading?: boolean;
  clearable?: boolean;
  autoResize?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onChange?: (value: string) => void;
  onType?: (value: string) => void;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
  "aria-invalid"?: boolean;
  maxLength?: number;
  inputMode?: "text" | "search" | "none" | "tel" | "url" | "email" | "numeric" | "decimal";
  autoComplete?: InputHTMLAttributes<HTMLInputElement>["autoComplete"];
  className?: string;
}
