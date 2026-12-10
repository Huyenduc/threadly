import { atom } from "jotai";
import type { ThemeColors } from "@/hooks/useTheme";

export enum Duration {
  // Just over 2 seconds
  LENGTH_SHORT = 2000,
  // About 5 seconds
  LENGTH_LONG = 5000,
  // Stays on screen until dismissed, replaced, or action button is tapped
  LENGTH_INDEFINITE = -1,
}

export type SnackbarPosition = "top" | "bottom";

export type SnackbarMeta = {
  text: string;
  duration?: Duration;
  position?: SnackbarPosition;
  textColor?: keyof ThemeColors;
  backgroundColor?: keyof ThemeColors;
  /** The max number of text lines to allow before ellipsizing. */
  numberOfLines?: number;
  action?: {
    text: string;
    textColor?: keyof ThemeColors;
    closeOnPress?: boolean;
    onPress?: () => void;
  };
  icon?: ({ color, size }: { color: string; size: number }) => React.ReactNode;
};

export type SnackbarItem = SnackbarMeta & {
  id: string;
  isOpen: boolean;
};

export const MAX_VISIBLE_STACK = 3;

export const snackbarsAtom = atom<SnackbarItem[]>([]);

export const snackbarTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const clearSnackbarTimer = (id: string) => {
  const timer = snackbarTimers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    snackbarTimers.delete(id);
  }
};
