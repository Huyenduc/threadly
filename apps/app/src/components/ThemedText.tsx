import { StyleSheet, Text, type TextProps } from "react-native";
import { type ThemeColors, useTheme } from "@/hooks/useTheme";

export type ThemedTextColor = keyof Pick<
  ThemeColors,
  "text" | "textGray" | "onPrimary" | "error" | "destructive" | "link"
>;

export type ThemedTextProps = TextProps & {
  color?: ThemedTextColor;
  type?: "default" | "title" | "defaultSemiBold" | "subtitle" | "link";
};

export function ThemedText({
  style,
  color,
  type = "default",
  ...rest
}: ThemedTextProps) {
  const { colors } = useTheme();
  const resolvedColor: ThemedTextColor =
    color ?? (type === "link" ? "link" : "text");

  return (
    <Text
      style={[{ color: colors[resolvedColor] }, styles[type], style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: 16,
  },
  defaultSemiBold: {
    fontSize: 16,
    fontWeight: "600",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  link: {
    lineHeight: 30,
    fontSize: 16,
  },
});
