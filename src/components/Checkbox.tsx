import { useTheme } from "@/hooks/useThemeColor";
import { Check } from "lucide-react-native";
import type { FC } from "react";
import { Pressable, StyleSheet, View } from "react-native";

type Props = {
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  shape?: "square" | "circle";
  disabled?: boolean;
};

export const Checkbox: FC<Props> = ({
  value,
  onValueChange,
  shape = "square",
  disabled = false,
}) => {
  const { colors, isDark } = useTheme();
  const checkboxColor = disabled ? colors.checkboxDisabled : colors.text;

  return (
    <Pressable
      style={({ pressed }) => ({
        alignSelf: "flex-start",
        opacity: pressed ? 0.6 : 1,
      })}
      onPress={() => onValueChange?.(!value)}
      disabled={disabled || !onValueChange}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value, disabled }}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: checkboxColor,
            backgroundColor: value ? checkboxColor : "transparent",
          },
          shape === "circle" && styles.circle,
        ]}
      >
        {value && (
          <Check
            size={14}
            color={disabled ? colors.checkboxDisabledIcon : colors.checkboxIcon}
            strokeWidth={isDark ? 4 : 3}
          />
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    borderWidth: 1.3,
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    borderRadius: 10,
  },
});
