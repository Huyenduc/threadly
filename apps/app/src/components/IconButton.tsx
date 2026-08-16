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
  ...pressableProps
}: IconButtonProps) {
  const { colors } = useTheme();
  const iconColor = color ?? colors.icon;

  return (
    <Pressable
      accessibilityRole="button"
      {...pressableProps}
      style={({ pressed }) => [
        styles.button,
        { opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <Icon color={iconColor} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
});
