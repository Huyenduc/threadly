/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useColorScheme } from "react-native";
import { Colors } from "@/constants/colors";

export function useTheme() {
  const isDark = useColorScheme() === "dark";
  const theme: keyof typeof Colors = isDark ? "dark" : "light";

  return {
    theme,
    colors: Colors[theme],
    isDark,
  };
}

export type ThemeColors = ReturnType<typeof useTheme>["colors"];
