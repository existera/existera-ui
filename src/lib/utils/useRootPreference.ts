import { useCallback, useEffect, useSyncExternalStore } from "react";

interface RootPreference<T extends string> {
  /** Name of both the localStorage entry and the data attribute on <html>. */
  name: string;
  values: readonly T[];
  /** The value that needs no attribute. */
  base: T;
}

function read<T extends string>({ name, values }: RootPreference<T>): T | null {
  try {
    const stored = localStorage.getItem(name);
    return values.find((value) => value === stored) ?? null;
  } catch {
    return null;
  }
}

function store(name: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
  } catch {
    // Storage can be unavailable (private mode); the value still applies for this page.
  }
}

function apply<T extends string>({ name, base }: RootPreference<T>, value: T) {
  const html = document.documentElement;

  if (value === base) delete html.dataset[name];
  else html.dataset[name] = value;
}

/** A visual option the user can choose, kept in localStorage and set as a data attribute on <html>. */
export function useRootPreference<T extends string>(preference: RootPreference<T>, defaultValue: T) {
  const eventName = `ex-${preference.name}-change`;

  const subscribe = useCallback(
    (callback: () => void) => {
      window.addEventListener("storage", callback);
      window.addEventListener(eventName, callback);

      return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(eventName, callback);
      };
    },
    [eventName],
  );

  const value = useSyncExternalStore(
    subscribe,
    () => read(preference) ?? defaultValue,
    () => defaultValue,
  );

  useEffect(() => apply(preference, value), [preference, value]);

  const change = useCallback(
    (next: T | null) => {
      if (typeof window === "undefined") return;

      store(preference.name, next);
      apply(preference, next ?? defaultValue);
      window.dispatchEvent(new Event(eventName));
    },
    [preference, defaultValue, eventName],
  );

  const setValue = useCallback((next: T) => change(next), [change]);
  const resetValue = useCallback(() => change(null), [change]);

  return { value, setValue, resetValue };
}
