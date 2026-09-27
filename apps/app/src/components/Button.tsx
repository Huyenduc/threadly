import type { FC } from "react";
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  Text,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/hooks/useTheme";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "fill" | "outline" | "text";
  size?: "xsmall" | "small" | "medium" | "large";
  width?: "full" | "hug";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const Button: FC<ButtonProps> = ({
  title,
  onPress,
  variant = "fill",
  size = "medium",
  width,
  loading = false,
  disabled = false,
  style,
}) => {
  const { colors } = useTheme();
  const resolvedWidth = width ?? (variant === "text" ? "hug" : "full");

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.8 : 1,
          justifyContent: "center",
          alignItems: "center",
          borderWidth: variant === "outline" ? 1 : undefined,
          paddingHorizontal: 10,
          borderRadius: 8,

          ...(resolvedWidth === "full" && { width: "100%" }),
          ...(resolvedWidth === "hug" && { width: "auto" }),

          ...(size === "xsmall" && { height: 30 }),
          ...(size === "small" && { height: 35 }),
          ...(size === "medium" && { height: 45 }),
          ...(size === "large" && { height: 50 }),

          ...(variant === "fill" && {
            backgroundColor: disabled ? colors.disabled : colors.primary,
            borderColor: disabled ? colors.disabled : colors.primary,
          }),

          ...(variant === "outline" && {
            backgroundColor: "transparent",
            borderColor: disabled ? colors.disabledBorder : colors.border,
          }),
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "fill" ? colors.onPrimary : colors.text}
        />
      ) : (
        <Text
          numberOfLines={1}
          style={{
            fontWeight: "bold",
            ...(size === "xsmall" && { fontSize: 12 }),
            ...(size === "small" && { fontSize: 14 }),
            ...(size === "medium" && { fontSize: 16 }),
            ...(size === "large" && { fontSize: 16 }),
            ...(variant === "fill" && { color: colors.onPrimary }),
            ...(variant === "outline" && {
              color: colors.text,
            }),
            ...(variant === "text" && {
              color: colors.text,
            }),
            opacity: disabled ? 0.5 : 1,
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
};
