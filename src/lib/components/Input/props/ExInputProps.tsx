import type { ExFormFieldProps } from "../../../types/Form";
import type { InputHTMLAttributes, ReactNode } from "react";
import type { ExInputType, InputRadius, InputSize, InputState } from "../types/ExInputType";

export interface ExInputProps extends ExFormFieldProps<HTMLInputElement> {
  id?: string;
  type?: ExInputType;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  children?: ReactNode;
  state?: InputState;
  disabled?: boolean;
  size?: InputSize;
  radius?: InputRadius;
  loading?: boolean;
  clearable?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  debounce?: number;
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
  textAlign?: "left" | "center" | "right";
}
