import type { LucideIcon, LucideProps } from "lucide-react-native";
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/hooks/useTheme";

type IconButtonProps = Omit<PressableProps, "children" | "style"> & {
  Icon: LucideIcon;
  color: NonNullable<LucideProps["color"]>;
  size?: LucideProps["size"];
  style?: StyleProp<ViewStyle>;
  strokeWidth?: LucideProps["strokeWidth"];
};

/**
 * Reusable pressable button for icons from `lucide-react-native`.
 * It accepts standard `Pressable` props and reduces opacity while pressed.
 *
 * @example
 * ```tsx
 * <IconButton
 *   Icon={Settings}
 *   color={colors.icon}
 *   onPress={openSettings}
 * />
 * ```
 */
export function IconButton({
  Icon,
  color,
  size = 24,
  style,
  strokeWidth,
  hitSlop = 10,
  ...pressableProps
}: IconButtonProps) {
  const { colors } = useTheme();
  const iconColor = color ?? colors.icon;
  const contentSize =
    typeof size === "number"
      ? { width: size, height: size }
      : styles.hugContent;

  return (
    <Pressable
      accessibilityRole="button"
      {...pressableProps}
      style={({ pressed }) => [
        styles.button,
        contentSize,
        { opacity: pressed ? 0.7 : 1 },
        style,
      ]}
      hitSlop={hitSlop}
    >
      <Icon color={iconColor} size={size} strokeWidth={strokeWidth} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
  hugContent: {
    alignSelf: "flex-start",
  },
});
