import { useState, useEffect } from 'react';

/**
 * Debounces a value — returns the value only after `delay` ms of inactivity.
 * Use for search inputs to avoid firing a query on every keystroke.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
