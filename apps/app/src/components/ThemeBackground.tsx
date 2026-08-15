import { View, type ViewProps } from "react-native";

import { useTheme } from "@/hooks/useTheme";

export type ThemeBackgroundProps = ViewProps & {};

export function ThemeBackground({
  style,
  ...otherProps
}: ThemeBackgroundProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[{ backgroundColor: colors.background }, style]}
      {...otherProps}
    />
  );
}
