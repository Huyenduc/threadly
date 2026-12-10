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
    onPress: () => void;
  };
  icon?: ({ color, size }: { color: string; size: number }) => React.ReactNode;
};

export const snackbarsAtom = atom<Record<string, SnackbarMeta>>({});
export const activeSnackbarIdAtom = atom<string | null>(null);
