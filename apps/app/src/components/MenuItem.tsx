import {
  ChevronRight,
  type LucideIcon,
  type LucideProps,
} from "lucide-react-native";
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/hooks/useTheme";

type MenuItemProps = {
  Icon?: LucideIcon;
  color: NonNullable<LucideProps["color"]>;
  iconColor?: LucideProps["color"];
  iconSize?: LucideProps["size"];
  label: string;
  onPress: NonNullable<PressableProps["onPress"]>;
  style?: StyleProp<ViewStyle>;
};

/**
 * Reusable navigation item with an optional icon from `lucide-react-native`.
 * It displays a label and chevron, and reduces opacity while pressed.
 *
 * @example
 * ```tsx
 * <MenuItem
 *   Icon={Languages}
 *   color={colors.text}
 *   iconColor={colors.icon}
 *   label="Language"
 *   onPress={openLanguageSettings}
 * />
 * ```
 */
export function MenuItem({
  Icon,
  color,
  iconColor = color,
  iconSize = 22,
  label,
  onPress,
  style,
}: MenuItemProps) {
  const { colors } = useTheme();
  const menuIconColor = iconColor ?? colors.icon;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={20}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { opacity: pressed ? 0.6 : 1 },
        style,
      ]}
    >
      {Icon && <Icon color={menuIconColor} size={iconSize} />}
      <Text style={[styles.label, { color }]}>{label}</Text>
      <ChevronRight color={color} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
});
