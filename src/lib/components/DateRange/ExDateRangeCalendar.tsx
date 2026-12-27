"use client";
import { useCalendarKeyboard, handlePickerGroupKeyDown } from "../../hooks/useCalendarKeyboard";

import { useLayoutEffect, useMemo, useRef, useState, useCallback } from "react";
import type { ExDateRangeCalendarProps } from "./props/ExDateRangeContentProps";
import type { ContentStyle } from "./types/ExDateRangeType";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { parseDate as parseDateValue } from "../DatePicker/utils/parseDate";
import { cn } from "../../utils/Utils";
import { useRegisterModalPortal } from "../Modal/context/ExModalContext";

const GAP = 2;
const VIEWPORT_PADDING = 8;
const WEEK_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const YEARS = Array.from({ length: 201 }, (_, i) => 1900 + i);
const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const PICKER_PADDING = (PICKER_HEIGHT - ITEM_HEIGHT) / 2;

interface CalendarDay {
  date: number;
  current: boolean;
  value: Date;
}

export default function ExDateRangeCalendar({
  open,
  popupId,
  onPopupKeyDown,
  startDateValue,
  endDateValue,
  triggerRef,
  contentRef,
  format = "DD-MM-YYYY",
  startDate,
  endDate,
  disabledDate,
  onSelectStart,
  onSelectRange,
  onSelectEnd,
  onClear,
  initialViewDate,
}: ExDateRangeCalendarProps) {
  const [view, setView] = useState<"calendar" | "month" | "year">("calendar");
  const registerPortalRef = useRegisterModalPortal<HTMLDivElement>();
  const previousView = useRef(view);
  useLayoutEffect(() => {
    if (previousView.current !== view) {
      previousView.current = view;
      // Only move focus when the user is already navigating the popup with the keyboard.
      if (contentRef.current?.contains(document.activeElement)) {
        (contentRef.current.querySelector<HTMLButtonElement>('[tabindex="0"]') ?? contentRef.current.querySelector<HTMLButtonElement>("button"))?.focus();
      }
    }
  }, [view, contentRef]);
  const yearRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<ContentStyle>({
    top: -99999,
    left: -99999,
    minWidth: 0,
    visibility: "hidden",
  });
  const parseDate = (value?: string) => parseDateValue(value, format);

  const selectedStartDate = parseDate(startDateValue);
  const selectedEndDate = parseDate(endDateValue);
  const [currentDate, setCurrentDate] = useState(
    () => parseDate(initialViewDate) ?? selectedStartDate ?? new Date(),
  );
  const [state, setState] = useState<"START" | "END" | null>(null);
  const [currentStartDate, setCurrentStartDate] = useState(
    () => selectedStartDate ?? new Date(),
  );
  const [currentEndDate, setCurrentEndDate] = useState(
    () => selectedEndDate ?? new Date(),
  );

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const today = new Date();
  const minDate = parseDate(startDate);
  const maxDate = parseDate(endDate);

  const isSelectable = (date: Date) => {
    const target = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );
    if (minDate) {
      const min = new Date(
        minDate.getFullYear(),
        minDate.getMonth(),
        minDate.getDate(),
      );
      if (target < min) return false;
    }
    if (maxDate) {
      const max = new Date(
        maxDate.getFullYear(),
        maxDate.getMonth(),
        maxDate.getDate(),
      );
      if (target > max) return false;
    }
    return true;
  };

  const formatDate = (date: Date) => {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    return format === "YYYY-MM-DD"
      ? `${yyyy}-${mm}-${dd}`
      : `${dd}-${mm}-${yyyy}`;
  };

  const calendar = useMemo<CalendarDay[]>(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();
    const days: CalendarDay[] = [];
    for (let i = firstDay; i > 0; i--) {
      days.push({
        date: previousMonthDays - i + 1,
        current: false,
        value: new Date(year, month - 1, previousMonthDays - i + 1),
      });
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        date: i,
        current: true,
        value: new Date(year, month, i),
      });
    }
    const totalCells = days.length <= 35 ? 35 : 42;
    for (let i = 1; days.length < totalCells; i++) {
      days.push({
        date: i,
        current: false,
        value: new Date(year, month + 1, i),
      });
    }
    return days;
  }, [month, year]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const content = contentRef.current;
    if (!trigger || !content) return;
    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();
    const openTop =
      window.innerHeight - triggerRect.bottom < contentRect.height + GAP &&
      triggerRect.top > contentRect.height;
    setStyle({
      top: openTop
        ? triggerRect.top + window.scrollY - contentRect.height - GAP
        : triggerRect.bottom + window.scrollY + GAP,
      left: Math.max(
        window.scrollX + VIEWPORT_PADDING,
        Math.min(
          triggerRect.left +
            window.scrollX +
            (triggerRect.width - contentRect.width) / 2,
          window.scrollX +
            window.innerWidth -
            contentRect.width -
            VIEWPORT_PADDING,
        ),
      ),
      minWidth: 240,
      visibility: "visible",
    });
  }, [triggerRef, contentRef]);

  useLayoutEffect(() => {
    updatePosition();
    if (view !== "year") return;
    const index = YEARS.indexOf(year);
    yearRef.current?.scrollTo({
      top: index * ITEM_HEIGHT,
      behavior: "instant",
    });
  }, [view, year, updatePosition]);

  useLayoutEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(updatePosition);
    const observer = new ResizeObserver(updatePosition);
    if (contentRef.current) {
      observer.observe(contentRef.current);
    }
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, contentRef, updatePosition]);

  const isDisabledDate = (date: Date) => {
    if (disabledDate) return disabledDate.includes(formatDate(date));
  };

  const dayProps = useCalendarKeyboard(calendar, selectedStartDate, date => isSelectable(date) && !isDisabledDate(date), setCurrentDate, contentRef);
  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      id={popupId}
      onKeyDown={onPopupKeyDown}
      ref={(element) => { contentRef.current = element; registerPortalRef(element); }}
      tabIndex={-1}
      aria-label="Date range picker"
      style={{
        position: "absolute",
        zIndex: 9999,
        top: style.top,
        left: style.left,
        minWidth: Math.max(style.minWidth, 260),
        visibility: style.visibility,
      }}
      className="rounded-lg ex-glass border border-border bg-panel shadow-lg overflow-hidden"
      onMouseDown={(e) => {
        // Keep focus in the date input while picking with the pointer; clicks still fire.
        if ((e.target as HTMLElement).closest("select,input,textarea")) return;
        e.preventDefault();
      }}
    >
      <div className="flex justify-between items-center gap-2 px-1 py-1 mb-3 border border-border">
        <div className="flex items-center gap-2 w-full">
          <button
            type="button"
            onClick={() => {
              setCurrentDate(currentStartDate);
              if (state === "END") {
                setState("START");
                setView("month");
                return;
              }
              if (!state) {
                setState("START");
                setView("month");
                return;
              }
              setState(null);
              setView("calendar");
            }}
            className={cn(
              state === "START" && "bg-primary-soft text-primary",
              "flex items-center select-none whitespace-nowrap gap-1 text-xs rounded-sm px-2 py-1 hover:bg-surface-3 active:bg-surface-3 cursor-pointer w-full",
            )}
          >
            {selectedStartDate?.getDate()} {MONTHS[currentStartDate.getMonth()]}{" "}
            {currentStartDate.getFullYear()}
            <ChevronDown size={12} />
          </button>

          <ArrowRight className="w-full" size={12} />

          <button
            type="button"
            onClick={() => {
              setCurrentDate(currentEndDate);
              if (state === "START") {
                setState("END");
                setView("month");
                return;
              }
              if (!state) {
                setState("END");
                setView("month");
                return;
              }
              setState(null);
              setView("calendar");
            }}
            className={cn(
              state === "END" && "bg-primary-soft text-primary",
              "flex items-center select-none whitespace-nowrap gap-1 text-xs rounded-sm px-2 py-1 hover:bg-surface-3 active:bg-surface-3 cursor-pointer w-full",
            )}
          >
            {selectedEndDate?.getDate()} {MONTHS[currentEndDate.getMonth()]}{" "}
            {currentEndDate.getFullYear()}
            <ChevronDown size={12} />
          </button>
        </div>
      </div>

      {view === "month" && (
        <div>
          <div className="grid grid-cols-3 gap-1 px-2 pb-2">
            {MONTHS.map((item, index) => (
              <button
                key={item}
                aria-label={item}
                tabIndex={index === month ? 0 : -1}
                onKeyDown={e => handlePickerGroupKeyDown(e, 3)}
                type="button"
                onClick={() => {
                  if (state === "START") {
                    setCurrentStartDate(
                      new Date(year, index, Math.min(currentStartDate.getDate(), new Date(year, index + 1, 0).getDate())),
                    );
                    setCurrentDate(
                      new Date(year, index, Math.min(currentStartDate.getDate(), new Date(year, index + 1, 0).getDate())),
                    );
                  }
                  if (state === "END") {
                    setCurrentEndDate(
                      new Date(year, index, Math.min(currentEndDate.getDate(), new Date(year, index + 1, 0).getDate())),
                    );
                    setCurrentDate(
                      new Date(year, index, Math.min(currentEndDate.getDate(), new Date(year, index + 1, 0).getDate())),
                    );
                  }
                  setView("year");
                }}
                className={`
          h-9 rounded-md text-xs transition cursor-pointer
          ${index === month ? "border border-primary text-primary" : "hover:bg-primary-soft active:bg-primary-soft hover:text-primary"}
        `}
              >
                {item.slice(0, 3)}
              </button>
            ))}
          </div>
          <div className="flex w-full justify-end text-xs mt-2 p-2 border-t border-t-border gap-2 bg-surface-2">
            <button
              type="button"
              onClick={() => {
                setState(null);
                setView("calendar");
              }}
              className="flex py-1 items-center rounded-sm select-none hover:bg-primary-soft active:bg-primary-soft px-2 text-xs font-medium text-primary transition hover:opacity-90 cursor-pointer"
            >
              Back
            </button>
          </div>
        </div>
      )}
      {view === "year" && (
        <div>
          <div className="flex justify-center pb-2">
            <div className="relative w-32">
              <div
                ref={yearRef}
                className="relative h-full overflow-y-auto overflow-x-hidden snap-y snap-mandatory scroll-smooth ex-textarea-scroll"
                style={{
                  right: "-5px",
                  height: PICKER_HEIGHT,
                  paddingTop: PICKER_PADDING,
                  paddingBottom: PICKER_PADDING,
                }}
              >
                {YEARS.map((item) => {
                  const active = item === year;
                  return (
                    <button
                      key={item}
                      tabIndex={active ? 0 : -1}
                      onKeyDown={e => handlePickerGroupKeyDown(e)}
                      type="button"
                      onClick={() => {
                        if (state === "START") {
                          setCurrentStartDate(
                            new Date(
                              item,
                              currentStartDate.getMonth(),
                              Math.min(currentStartDate.getDate(), new Date(item, currentStartDate.getMonth() + 1, 0).getDate()),
                            ),
                          );
                          setCurrentDate(
                            new Date(
                              item,
                              currentStartDate.getMonth(),
                              Math.min(currentStartDate.getDate(), new Date(item, currentStartDate.getMonth() + 1, 0).getDate()),
                            ),
                          );
                        }
                        if (state === "END") {
                          setCurrentEndDate(
                            new Date(
                              item,
                              currentEndDate.getMonth(),
                              Math.min(currentEndDate.getDate(), new Date(item, currentEndDate.getMonth() + 1, 0).getDate()),
                            ),
                          );
                          setCurrentDate(
                            new Date(
                              item,
                              currentEndDate.getMonth(),
                              Math.min(currentEndDate.getDate(), new Date(item, currentEndDate.getMonth() + 1, 0).getDate()),
                            ),
                          );
                        }
                        setView("calendar");
                        setState(null);
                      }}
                      style={{
                        height: ITEM_HEIGHT,
                      }}
                      className={`
                relative
                z-10
                flex
                w-full
                snap-center
                items-center
                justify-center
                transition-all
                duration-200
                ease-out
                select-none
                cursor-pointer
                ${
                  active
                    ? `
                        scale-110
                        text-base
                        font-semibold
                        text-primary
                      `
                    : `
                        scale-95
                        text-sm
                        text-muted
                        opacity-60
                        hover:opacity-100
                      `
                }
              `}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex w-full justify-end text-xs mt-2 p-2 border-t border-t-border gap-2 bg-surface-2">
            <button
              type="button"
              onClick={() => setView("month")}
              className="flex py-1 items-center select-none rounded-sm hover:bg-primary-soft active:bg-primary-soft px-2 text-xs font-medium text-primary transition hover:opacity-90 cursor-pointer"
            >
              Back
            </button>
          </div>
        </div>
      )}
      {view === "calendar" && (
        <div>
          <div className="flex items-center justify-between px-3 mb-3">
            <span className="text-md font-medium">
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <div className="flex gap-0.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => {
                  setCurrentDate(new Date(year, month - 1, 1));
                }}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-border transition hover:bg-surface-3 active:bg-surface-3 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => {
                  setCurrentDate(new Date(year, month + 1, 1));
                }}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-border transition hover:bg-surface-3 active:bg-surface-3 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <div className="mb-1 grid grid-cols-7 gap-1 text-center px-2">
            {WEEK_DAYS.map((day) => (
              <div key={day} className="text-xs text-muted">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 px-2">
            {calendar.map(({ date, current, value }) => {
              const selectable = isSelectable(value);
              const disabled = !selectable || isDisabledDate(value);
              const isToday = value.toDateString() === today.toDateString();
              const isSelectedStart =
                selectedStartDate &&
                value.getFullYear() === selectedStartDate.getFullYear() &&
                value.getMonth() === selectedStartDate.getMonth() &&
                value.getDate() === selectedStartDate.getDate();
              const isSelectedEnd =
                selectedEndDate &&
                value.getFullYear() === selectedEndDate.getFullYear() &&
                value.getMonth() === selectedEndDate.getMonth() &&
                value.getDate() === selectedEndDate.getDate();
              const isInRange =
                selectedStartDate &&
                selectedEndDate &&
                value.getTime() > selectedStartDate.getTime() &&
                value.getTime() < selectedEndDate.getTime();

              return (
                <button
                  {...dayProps(value)}
                  aria-current={isToday ? "date" : undefined}
                  aria-pressed={Boolean(isSelectedStart || isSelectedEnd || isInRange)}
                  key={value.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (!value) return;
                    if (!selectedStartDate || !selectedEndDate) {
                      if (onSelectRange) onSelectRange({ startDate: formatDate(value), endDate: formatDate(value) });
                      else { onSelectStart?.(formatDate(value)); onSelectEnd?.(formatDate(value)); }
                      return;
                    }
                    if (value < selectedStartDate) {
                      setCurrentStartDate(value);
                      onSelectStart?.(formatDate(value));
                      return;
                    }
                    if (value > selectedEndDate) {
                      setCurrentEndDate(value);
                      onSelectEnd?.(formatDate(value));
                      return;
                    }
                    setCurrentStartDate(value);
                    setCurrentEndDate(value);
                    if (onSelectRange) onSelectRange({ startDate: formatDate(value), endDate: formatDate(value) });
                      else { onSelectStart?.(formatDate(value)); onSelectEnd?.(formatDate(value)); }
                  }}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center select-none rounded-full text-center text-xs transition",
                    !current && "text-muted opacity-40",
                    disabled
                      ? "cursor-not-allowed opacity-35"
                      : !isSelectedStart && !isSelectedEnd && !isToday
                        ? "cursor-pointer hover:bg-primary-soft active:bg-primary-soft hover:text-primary"
                        : "cursor-pointer",
                    isToday && "border border-primary text-primary",
                    (isSelectedStart || isSelectedEnd) && !disabled
                      ? "bg-primary-solid text-primary-foreground"
                      : isInRange && !disabled
                        ? "bg-primary-soft text-primary"
                        : "",
                  )}
                >
                  {date}
                </button>
              );
            })}
          </div>
          <div className="flex w-full justify-end text-xs mt-2 p-2 border-t border-t-border gap-2 bg-surface-2">
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                setCurrentDate(today);
                setCurrentStartDate(today);
                setCurrentEndDate(today);
                onClear?.();
              }}
              className="flex py-1 items-center rounded-sm select-none hover:bg-primary-soft active:bg-primary-soft px-2 text-xs font-medium text-primary transition hover:opacity-90 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              disabled={!isSelectable(today) || isDisabledDate(today)}
              onClick={() => {
                const today = new Date();
                if (!isSelectable(today) || isDisabledDate(today)) return;
                setCurrentDate(today);
                setCurrentStartDate(today);
                setCurrentEndDate(today);
                if (onSelectRange) onSelectRange({ startDate: formatDate(today), endDate: formatDate(today) });
                      else { onSelectStart?.(formatDate(today)); onSelectEnd?.(formatDate(today)); }
              }}
              className="flex py-1 items-center select-none rounded-sm bg-primary-solid px-2 text-xs font-medium text-primary-foreground transition hover:opacity-90 cursor-pointer"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
