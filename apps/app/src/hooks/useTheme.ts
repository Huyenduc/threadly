/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from "@/constants/colors";
import { useColorScheme } from "react-native";

export function useTheme() {
  const isDark = useColorScheme() === "dark";
  const theme = isDark ? "dark" : "light";

  return {
    theme,
    colors: Colors[theme],
    isDark,
  };
}
