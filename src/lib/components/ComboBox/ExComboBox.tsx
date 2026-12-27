"use client";
import { useNativeField } from "../../hooks/useNativeField";

import React, { Children, isValidElement, type ReactElement, useEffect, useMemo, useRef, useState, useId } from "react";
import Prefix from "../Prefix/ExPrefix";
import Suffix from "../Suffix/ExSuffix";
import ExPrefix from "../Prefix/ExPrefix";
import ExSuffix from "../Suffix/ExSuffix";
import { FormControlBaseClass, FormControlDisabledClass } from "../../styles/FormControl";
import { cn } from "../../utils/Utils";
import { CircleCheck, Loader, TriangleAlert, X } from "lucide-react";

import type { CompoundComboBox } from "./types/ExComboBoxType";
import type { ExComboBoxProps } from "./props/ExComboBoxProps";
import type { ExComboBoxItemProps, ExOption } from "./props/ExComboBoxItemProps";

import { ComboBoxPadding, ComboBoxSizeClass, ComboBoxStateClass, ComboBoxStateIconSize } from "./class/ExComboBoxClass";
import ExComboBoxItem from "./ExComboBoxItem";
import ExBadge from "../Badge/ExBadge";
import ExComboBoxContent from "./ExComboBoxContent";
import { ComboBoxItemSizeClass } from "./class/ExComboBoxItemClass";
import { EX_INPUT_OPERATOR_COMPONENT } from "../InputOperator/context/ExInputOperatorMarker";
import { useInputOperator } from "../InputOperator/context/ExInputOperatorContext";

const ExComboBox = (<T,>(props: ExComboBoxProps<T>) => {
  const {
    children,
    id,
    placeholder = "Please type here...",
    value,
    defaultValue = "",
    defaultSelected = [],
    onChange,
    onSearchChange,
    getOptionValue,
    name,
    ref,
    readOnly = false,
    leftIcon,
    rightIcon,
    size = "md",
    radius = "default",
    state: stateProp,
    disabled: disabledProp = false,
    clearable = false,
    loading = false,
    selected: controlledSelected,
    multiple = false,
    debounce = 0,
    badgeVariant = "solid",
    badgeColor = "primary",
    onSelection,
    onType,
    ...nativeProps
  } = props;
  const { operator, size: operatorSize, disabled: operatorDisabled, state: operatorState } = useInputOperator();
  const disabled = disabledProp || operatorDisabled;
  const state = stateProp ?? (operator ? operatorState : "default");
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;
  const inputSize = operator ? operatorSize : size;
  const [focused, setFocused] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSearch = useRef<string | null>(null);
  const typeCallback = useRef(onType);
  useEffect(() => { typeCallback.current = onType; }, [onType]);

  const triggerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const controlled = "value" in props;
  const [searchValue, setInternalValue] = useState(defaultValue);
  const internalValue = controlled ? value ?? "" : searchValue;
  useEffect(() => {
    if (disabled || readOnly || (controlled && pendingSearch.current !== null && value !== pendingSearch.current)) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      pendingSearch.current = null;
    }
  }, [controlled, value, disabled, readOnly]);
  const selectionControlled = "selected" in props;
  const [internalSelected, setInternalSelected] = useState<ExOption<T>[]>(defaultSelected);
  const selected = useMemo(() => selectionControlled ? controlledSelected ?? [] : internalSelected,
    [selectionControlled, controlledSelected, internalSelected]);
  const changeSelection = (next: ExOption<T>[]) => {
    if (disabled || readOnly) return;
    if (!selectionControlled) setInternalSelected(next);
    (onChange ?? onSelection)?.(next);
  };
  const inputRef = useNativeField<HTMLInputElement>(ref, element => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!controlled) setInternalValue(defaultValue);
    if (!selectionControlled) setInternalSelected(defaultSelected);
    const resetSelected = selectionControlled ? controlledSelected ?? [] : defaultSelected;
    element.value = !multiple && resetSelected.length ? resetSelected[0].label : controlled ? value ?? "" : defaultValue;
    setOpen(false);
  });
  const serializeOption = (item: ExOption<T>) => {
    if (getOptionValue) return getOptionValue(item);
    if (typeof item.value === "string" || typeof item.value === "number") return String(item.value);
    throw new Error("A named ExComboBox with object values requires getOptionValue");
  };
  useEffect(() => {
    inputRef.current?.setCustomValidity(nativeProps.required && selected.length === 0 ? "Please select an option." : "");
  }, [inputRef, nativeProps.required, selected.length]);

  let prefix: React.ReactNode = null;
  let suffix: React.ReactNode = null;

  Children.forEach(children, (child) => {
    if (
      !isValidElement<{
        children?: React.ReactNode;
      }>(child)
    ) {
      return;
    }

    if (child.type === Prefix) {
      prefix = child.props.children;
    }

    if (child.type === Suffix) {
      suffix = child.props.children;
    }
  });

  const filteredItems = useMemo(() => {
    const allItems = Children.toArray(children).filter((child) => {
      if (!isValidElement<ExComboBoxItemProps<T>>(child)) {
        return false;
      }

      if (child.type !== ExComboBoxItem) {
        return false;
      }

      return true;
    });

    if (!multiple && selected.length > 0) {
      return allItems as ReactElement<ExComboBoxItemProps<T>>[];
    }

    const keyword = internalValue.trim().toLowerCase();

    if (!keyword) {
      return allItems as ReactElement<ExComboBoxItemProps<T>>[];
    }

    return allItems.filter(
      (child) => isValidElement<ExComboBoxItemProps<T>>(child) && child.props.label.toLowerCase().includes(keyword),
    ) as ReactElement<ExComboBoxItemProps<T>>[];
  }, [children, internalValue, multiple, selected]);

  const getNextEnabledIndex = (start: number, direction: 1 | -1) => {
    for (let i = start + direction; i >= 0 && i < filteredItems.length; i += direction) {
      const child = filteredItems[i];

      if (isValidElement<ExComboBoxItemProps<T>>(child) && !child.props.disabled) {
        return i;
      }
    }

    return start;
  };

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }

    if (activeIndex >= filteredItems.length) {
      setActiveIndex(filteredItems.length - 1);
    }
  }, [open, filteredItems.length, activeIndex]);

  useEffect(() => {
    if (activeIndex < 0) {
      return;
    }

    itemRefs.current[activeIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [activeIndex]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || readOnly) {
      return;
    }

    const nextValue = e.target.value;

    if (!controlled) setInternalValue(nextValue);
    onSearchChange?.(nextValue);

    if (!multiple && selected.length > 0 && selected[0].label !== nextValue) {
      changeSelection([]);
    }

    if (!onType || onType === onSearchChange) {
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (debounce <= 0) {
      onType(nextValue);
      return;
    }

    pendingSearch.current = nextValue;
    debounceRef.current = setTimeout(() => {
      pendingSearch.current = null;
      typeCallback.current?.(nextValue);
    }, debounce);
  };

  const handleClear = () => {
    if (disabled || readOnly) {
      return;
    }

    if (!controlled) setInternalValue("");
    onSearchChange?.("");
    changeSelection([]);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (onType !== onSearchChange) onType?.("");
  };

  const items = (() => {
    const filtered = filteredItems.map((child, index) => {
      if (!isValidElement<ExComboBoxItemProps<T>>(child)) {
        return null;
      }
      const itemValue = child.props.value;
      const selectedItem = selected.some((item) => JSON.stringify(item.value) === JSON.stringify(itemValue));
      return (
        <ExComboBoxItem
          key={child.key ?? index}
          id={`${listboxId}-option-${index}`}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          size={inputSize}
          disabled={disabled || readOnly || child.props.disabled}
          value={child.props.value}
          label={child.props.label}
          selected={selectedItem}
          active={activeIndex === index}
          onSelect={(value, label) => {
            if (disabled || readOnly || child.props.disabled) {
              return;
            }
            const typedValue = value as T;
            const option: ExOption<T> = {
              value: typedValue,
              label: String(label),
            };
            let nextSelected: ExOption<T>[];
            if (multiple) {
              const exists = selected.some((item) => JSON.stringify(item.value) === JSON.stringify(typedValue));
              nextSelected = exists
                ? selected.filter((item) => JSON.stringify(item.value) !== JSON.stringify(typedValue))
                : [...selected, option];
              setInternalValue("");
              requestAnimationFrame(() => {
                if (!disabled) {
                  inputRef.current?.focus();
                }
              });
            } else {
              nextSelected = [option];
              setInternalValue(option.label);
              setOpen(false);
              requestAnimationFrame(() => {
                inputRef.current?.focus();
              });
            }
            changeSelection(nextSelected);
          }}>
          {child.props.children}
        </ExComboBoxItem>
      );
    });

    return filtered.filter((item): item is React.ReactElement => item !== null);
  })();

  useEffect(() => {
    const handler = (e: Event) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) {
        return;
      }
      if (contentRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("focusin", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("focusin", handler);
    };
  }, []);

  return (
    <>
      {name && selected.map((item, index) => <input key={index} type="hidden" name={name} form={nativeProps.form} disabled={disabled} value={serializeOption(item)} />)}
      <div
        ref={triggerRef}
        className={cn(
          ComboBoxSizeClass[inputSize].height,
          operator && "h-full min-h-0",
          multiple && "h-auto",
          ComboBoxSizeClass[inputSize].radius[radius].default,
          operator
            ? "min-w-0 flex-1"
            : FormControlBaseClass,
          !operator && (disabled ? FormControlDisabledClass : ComboBoxStateClass[state]),
        operator && disabled && "cursor-not-allowed text-muted",
        )}
        >
        {!operator && prefix && (
          <ExPrefix textarea radius={radius} size={size}>
            {prefix}
          </ExPrefix>
        )}

        <div
          className={cn(
            "relative flex h-full min-w-0 flex-1 items-center",
            multiple && selected.length > 0 ? "px-1 py-0.5" : ComboBoxPadding[inputSize].wrapper,
            !operator && !suffix && prefix && ComboBoxSizeClass[inputSize].radius[radius].prefix,
            !operator && !prefix && suffix && ComboBoxSizeClass[inputSize].radius[radius].suffix,
            !operator && !prefix && !suffix && ComboBoxSizeClass[inputSize].radius[radius].default,
            disabled && "cursor-not-allowed",
          )}>
          {leftIcon && (
            <div className={cn(ComboBoxPadding[inputSize].left, disabled || !focused ? "text-muted" : "text-foreground")}>{leftIcon}</div>
          )}

          <div className="flex min-w-0 flex-1 flex-wrap gap-1 overflow-hidden">
            {multiple &&
              selected.map((option, index) => (
                <ExBadge
                  size={inputSize}
                  radius={radius}
                  key={index}
                  variant={badgeVariant}
                  color={badgeColor}
                  dismissible={!disabled && !readOnly}
                  onDismiss={() => {
                    if (disabled || readOnly) {
                      return;
                    }

                    changeSelection(selected.filter((_, i) => i !== index));
                  }}>
                  {option.label}
                </ExBadge>
              ))}

            <input
              {...nativeProps}
              readOnly={readOnly}
              required={nativeProps.required && selected.length === 0}
              aria-required={nativeProps.required}
              id={id}
              ref={inputRef}
              disabled={disabled}
              role="combobox"
              aria-haspopup="listbox"
              aria-autocomplete="list"
              aria-expanded={!disabled && !readOnly && open}
              aria-controls={open ? listboxId : undefined}
              aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
              aria-invalid={nativeProps["aria-invalid"] ?? (state === "error" || undefined)}
              className={cn(
                "min-h-0 border-none bg-transparent px-1 py-0 leading-none shadow-none outline-none",
                multiple ? "min-w-8 flex-1 basis-8" : "min-w-0 w-full",
                disabled && "cursor-not-allowed text-muted",
              )}
              value={!multiple && selected.length > 0 ? selected[0].label : internalValue}
              placeholder={selected.length ? "" : placeholder}
              onChange={handleChange}
              onFocus={(e) => {
                nativeProps.onFocus?.(e);
                if (disabled || readOnly) {
                  return;
                }

                setFocused(true);
                setOpen(true);
              }}
              onBlur={(e) => {
                nativeProps.onBlur?.(e);
                setFocused(false);

                if (disabled || readOnly) {
                  return;
                }

                if (!controlled && !multiple && selected.length > 0 && e.target.value !== selected[0].label) {
                  setInternalValue("");
                  changeSelection([]);
                }

                if (selected.length === 0) {
                  setInternalValue("");
                }
              }}
              onKeyDown={(e) => {
                if (disabled || readOnly || !open) {
                  return;
                }

                switch (e.key) {
                  case "ArrowDown":
                    e.preventDefault();

                    setActiveIndex((prev) => {
                      if (prev === -1) {
                        return getNextEnabledIndex(-1, 1);
                      }

                      return getNextEnabledIndex(prev, 1);
                    });

                    break;

                  case "ArrowUp":
                    e.preventDefault();

                    setActiveIndex((prev) => {
                      if (prev === -1) {
                        return getNextEnabledIndex(filteredItems.length, -1);
                      }

                      return getNextEnabledIndex(prev, -1);
                    });

                    break;

                  case "Enter": {
                    e.preventDefault();

                    if (activeIndex < 0) {
                      return;
                    }

                    const child = filteredItems[activeIndex];

                    if (isValidElement<ExComboBoxItemProps<T>>(child) && !child.props.disabled) {
                      itemRefs.current[activeIndex]?.click();
                    }

                    break;
                  }

                  case "Escape":
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen(false);
                    inputRef.current?.focus();
                    break;
                }
              }}
            />
          </div>

          {loading && (
            <div className="pl-2 text-muted">
              <Loader className={cn(ComboBoxStateIconSize[inputSize], "animate-spin-slow")} />
            </div>
          )}

          {clearable && (internalValue || selected.length > 0) && !disabled && !readOnly && (
            <div className="flex items-center pl-2">
              <button
                type="button"
                tabIndex={-1}
                onClick={handleClear}
                disabled={disabled}
                className={cn(ComboBoxStateIconSize[inputSize], "cursor-pointer border-none bg-transparent p-0 outline-none")}
                aria-label="Clear selection">
                <X className={ComboBoxStateIconSize[inputSize]} />
              </button>
            </div>
          )}

          {state === "success" && (
            <div className="pl-2 text-success">
              <CircleCheck className={ComboBoxStateIconSize[inputSize]} />
            </div>
          )}

          {state === "error" && (
            <div className="pl-2 text-danger">
              <TriangleAlert className={ComboBoxStateIconSize[inputSize]} />
            </div>
          )}

          {rightIcon && (
            <div className={cn(ComboBoxPadding[inputSize].right, disabled || !focused ? "text-muted" : "text-foreground")}>{rightIcon}</div>
          )}
        </div>

        {!operator && suffix && (
          <ExSuffix textarea radius={radius} size={size}>
            {suffix}
          </ExSuffix>
        )}
      </div>

      <ExComboBoxContent open={disabled || readOnly ? false : open} triggerRef={triggerRef} contentRef={contentRef}>
        <div id={listboxId} role="listbox" aria-label={nativeProps["aria-label"] ?? placeholder} aria-multiselectable={multiple || undefined} className="flex flex-col items-start gap-0 text-md">
          {items.length > 0 && items}

          {items.length === 0 && (
            <div className="w-full py-1">
              <p className={cn(ComboBoxItemSizeClass[inputSize], "select-none text-center text-muted")}>No options found.</p>
            </div>
          )}
        </div>
      </ExComboBoxContent>
    </>
  );
}) as CompoundComboBox;

ExComboBox.Prefix = Prefix;
ExComboBox.Suffix = Suffix;

Object.assign(ExComboBox, { [EX_INPUT_OPERATOR_COMPONENT]: true });
export default ExComboBox;
