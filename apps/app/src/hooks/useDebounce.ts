import { useEffect, useState } from "react";

type DebounceHook = <T>(value: T, milliSeconds?: number) => T;

export const useDebounce: DebounceHook = (value, milliSeconds = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, milliSeconds);

    return () => {
      clearTimeout(handler);
    };
  }, [value, milliSeconds]);

  return debouncedValue;
};
