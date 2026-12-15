import { StyleSheet, Text, type TextProps } from "react-native";
import { useTheme } from "@/hooks/useTheme";

export type ThemedTextColor =
  | "text"
  | "textGray"
  | "onPrimary"
  | "error"
  | "destructive"
  | "link";

export type ThemedTextProps = TextProps & {
  color?: ThemedTextColor;
  type?: keyof typeof styles;
};

export function ThemedText({
  style,
  color,
  type = "default",
  ...rest
}: ThemedTextProps) {
  const { colors } = useTheme();
  const textColor = colors[color ?? (type === "link" ? "link" : "text")];

  return <Text style={[{ color: textColor }, styles[type], style]} {...rest} />;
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
