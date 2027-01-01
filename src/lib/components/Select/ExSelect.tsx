"use client";
import { useNativeField } from "../../hooks/useNativeField";

import React, { Children, isValidElement, useState } from "react";
import { CircleCheck, Loader, TriangleAlert, X } from "lucide-react";

import Prefix from "../Prefix/ExPrefix";
import Suffix from "../Suffix/ExSuffix";
import ExPrefix from "../Prefix/ExPrefix";
import ExSuffix from "../Suffix/ExSuffix";

import type { CompoundSelect } from "./types/ExSelectType";

import { FormControlBaseClass, FormControlDisabledClass } from "../../styles/FormControl";
import { cn } from "../../utils/Utils";

import { SelectHeight, SelectPadding, SelectSizeClass, SelectStateClass, SelectStateIconSize } from "./Class/ExSelectClass";
import { EX_INPUT_OPERATOR_COMPONENT } from "../InputOperator/context/ExInputOperatorMarker";
import { useInputOperator } from "../InputOperator/context/ExInputOperatorContext";

const ExSelect: CompoundSelect = (props) => {
  const {
    id,
    children,
    selected: legacySelected,
    value,
    defaultValue,
    ref,
    readOnly = false,
    defaultSelected,
    onChange,
    name,
    required,
    autoComplete,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    option = [],
    placeholder = "Please Select Item",
    leftIcon,
    rightIcon,
    size = "md",
    radius = "default",
    state: stateProp,
    disabled: disabledProp = false,
    clearable = false,
    loading = false,
    className,
    textAlign = "left",
    ...nativeProps
  } = props;
  const { operator, size: operatorSize, disabled: operatorDisabled, state: operatorState } = useInputOperator();
  const disabled = disabledProp || operatorDisabled;
  const state = stateProp ?? (operator ? operatorState : "default");
  const inputSize = operator ? operatorSize : size;
  const [focused, setFocused] = useState(false);
  const controlled = "value" in props || "selected" in props;
  const selected = "value" in props ? value : legacySelected;
  const initial = "defaultValue" in props ? defaultValue : defaultSelected;
  const [internalValue, setInternalValue] = useState<string | null>(initial?.value ?? null);
  const selectedValue = controlled ? selected?.value : internalValue;
  /** A choice with an empty value, such as "All", takes the place of the placeholder and shows while nothing is selected. */
  const hasEmptyOption = option.some((item) => item.value === "");
  const selectedOption = option.find((item) => item.value === (selectedValue ?? "")) ?? null;

  const inputRef = useNativeField<HTMLSelectElement>(ref, (element) => {
    const next = controlled ? selected?.value : initial?.value;
    if (!controlled) setInternalValue(next ?? null);
    element.value = option.some((item) => item.value === next) ? next! : "";
  });

  let prefix: React.ReactNode = null;
  let suffix: React.ReactNode = null;

  Children.forEach(children, (child) => {
    if (!isValidElement<{ children: React.ReactNode }>(child)) {
      return;
    }

    if (child.type === Prefix) {
      prefix = child.props.children;
    }

    if (child.type === Suffix) {
      suffix = child.props.children;
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (disabled || readOnly) {
      return;
    }
    const nextSelected = option.find((item) => item.value === e.target.value) ?? null;
    if (!controlled) setInternalValue(nextSelected?.value ?? null);
    onChange?.(nextSelected);
  };

  const handleClear = () => {
    if (disabled || readOnly) {
      return;
    }
    if (!controlled) setInternalValue(null);
    onChange?.(null);
  };

  return (
    <div
      className={cn(
        SelectSizeClass[inputSize].height,
        operator && "h-full min-h-0",
        SelectSizeClass[inputSize].radius[radius].default,
        operator ? "min-w-0 flex-1" : FormControlBaseClass,
        !operator && (disabled ? FormControlDisabledClass : SelectStateClass[state]),
        operator && disabled && "cursor-not-allowed text-muted",
      )}>
      {!operator && prefix && (
        <ExPrefix radius={radius} size={size}>
          {prefix}
        </ExPrefix>
      )}

      <div
        className={cn(
          "relative flex h-full w-full items-center",
          SelectPadding[inputSize].wrapper,
          !operator && !suffix && prefix && SelectSizeClass[inputSize].radius[radius].prefix,
          !operator && !prefix && suffix && SelectSizeClass[inputSize].radius[radius].suffix,
          !operator && !prefix && !suffix && SelectSizeClass[inputSize].radius[radius].default,
          disabled && "cursor-not-allowed",
        )}>
        {leftIcon && (
          <div className={cn(SelectPadding[inputSize].left, disabled || !focused ? "text-muted" : "text-foreground")}>{leftIcon}</div>
        )}

        <select
          {...nativeProps}
          ref={inputRef}
          aria-readonly={readOnly}
          id={id}
          name={name}
          required={required}
          disabled={disabled}
          aria-label={ariaLabel ?? (ariaLabelledBy || id ? undefined : placeholder)}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid ?? (state === "error" || undefined)}
          value={selectedOption?.value ?? ""}
          onChange={handleChange}
          onFocus={(e) => {
            setFocused(true);
            nativeProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            nativeProps.onBlur?.(e);
          }}
          className={cn(
            SelectHeight[inputSize],
            selectedOption ? "text-foreground" : "text-muted",
            "min-w-8 w-full bg-transparent shadow-none outline-none",
            disabled && "cursor-not-allowed text-muted",
            className,
          )}
          style={{ textAlign }}
          autoComplete={autoComplete}>
          {!hasEmptyOption && (
            <option value="" disabled className="bg-surface text-muted">
              {placeholder}
            </option>
          )}

          {option.map((item) => (
            <option key={item.value} value={item.value} className="bg-surface text-foreground">
              {item.label}
            </option>
          ))}
        </select>

        {loading && (
          <div className="pl-2 text-muted">
            <Loader className={cn(SelectStateIconSize[inputSize], "animate-spin-slow")} />
          </div>
        )}

        {clearable && selectedOption?.value && !disabled && !readOnly && (
          <button
            type="button"
            tabIndex={-1}
            onClick={handleClear}
            disabled={disabled}
            className="cursor-pointer pl-2 outline-none"
            aria-label="Clear selection">
            <X className={SelectStateIconSize[inputSize]} />
          </button>
        )}

        {state === "success" && (
          <div className="pl-2 text-success">
            <CircleCheck className={SelectStateIconSize[inputSize]} />
          </div>
        )}

        {state === "error" && (
          <div className="pl-2 text-danger">
            <TriangleAlert className={SelectStateIconSize[inputSize]} />
          </div>
        )}

        {rightIcon && (
          <div className={cn(SelectPadding[inputSize].right, disabled || !focused ? "text-muted" : "text-foreground")}>{rightIcon}</div>
        )}
      </div>

      {!operator && suffix && (
        <ExSuffix radius={radius} size={size}>
          {suffix}
        </ExSuffix>
      )}
    </div>
  );
};

ExSelect.Prefix = Prefix;
ExSelect.Suffix = Suffix;

ExSelect[EX_INPUT_OPERATOR_COMPONENT] = true;
export default ExSelect;
