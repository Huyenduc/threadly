import {
  Keyboard,
  TouchableWithoutFeedback,
  View,
  type ViewProps,
} from "react-native";

import { useTheme } from "@/hooks/useTheme";

export type ThemeBackgroundProps = ViewProps & {
  dismissKeyboardOnPress?: boolean;
};

export function ThemeBackground({
  style,
  dismissKeyboardOnPress = false,
  ...otherProps
}: ThemeBackgroundProps) {
  const { colors } = useTheme();

  const content = (
    <View
      style={[{ backgroundColor: colors.background }, style]}
      {...otherProps}
    />
  );

  if (!dismissKeyboardOnPress) {
    return content;
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      {content}
    </TouchableWithoutFeedback>
  );
}
