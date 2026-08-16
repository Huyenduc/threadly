import { CircleX, Eye, EyeOff } from "lucide-react-native";
import { type FC, type ReactNode, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { IconButton } from "./IconButton";
import { ThemeBackground } from "./ThemeBackground";

type InputProps = Omit<TextInputProps, "onChangeText" | "value"> & {
  value: string;
  onChangeText: NonNullable<TextInputProps["onChangeText"]>;
  label?: string;
  isError?: boolean;
  hideRightIcon?: boolean;
  rightIcon?: ReactNode;
};

export const Input: FC<InputProps> = ({
  accessibilityLabel,
  editable = true,
  hideRightIcon = false,
  isError = false,
  label,
  multiline = false,
  onChangeText,
  placeholderTextColor,
  rightIcon,
  selectionColor,
  secureTextEntry = false,
  style,
  value,
  ...textInputProps
}) => {
  const { colors } = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const showClearButton = editable && value.length > 0;

  const renderedRightIcon = useMemo(() => {
    if (hideRightIcon) {
      return null;
    }

    if (rightIcon != null) {
      return rightIcon;
    }

    if (!editable) {
      return null;
    }

    if (secureTextEntry) {
      return (
        <IconButton
          Icon={isPasswordVisible ? EyeOff : Eye}
          color={colors.textGray}
          hitSlop={8}
          onPress={() => setIsPasswordVisible((visible) => !visible)}
          size={20}
        />
      );
    }

    if (showClearButton) {
      return (
        <IconButton
          Icon={CircleX}
          color={colors.textGray}
          hitSlop={8}
          onPress={() => onChangeText("")}
          size={18}
        />
      );
    }

    return null;
  }, [
    colors.textGray,
    editable,
    hideRightIcon,
    isPasswordVisible,
    onChangeText,
    rightIcon,
    secureTextEntry,
    showClearButton,
  ]);

  return (
    <ThemeBackground
      style={[
        styles.inputContainer,
        {
          backgroundColor: editable
            ? colors.background
            : colors.disabledBackground,
          borderColor: editable
            ? isError
              ? colors.error
              : colors.border
            : colors.disabledBorder,
        },
      ]}
    >
      <View style={styles.inputTextContainer}>
        {label && (
          <Text
            style={[
              styles.label,
              {
                color: editable ? colors.textGray : colors.disabled,
              },
            ]}
          >
            {label}
          </Text>
        )}
        <View style={styles.inputRow}>
          <TextInput
            {...textInputProps}
            accessibilityLabel={accessibilityLabel ?? label}
            editable={editable}
            multiline={multiline}
            onChangeText={onChangeText}
            placeholderTextColor={
              editable
                ? (placeholderTextColor ?? colors.textGray)
                : colors.disabled
            }
            selectionColor={selectionColor ?? "#0a73e8"}
            secureTextEntry={secureTextEntry && !isPasswordVisible}
            style={[
              styles.input,
              multiline && styles.multilineInput,
              { color: colors.text },
              style,
              !editable && { color: colors.disabled },
            ]}
            value={value}
          />

          {renderedRightIcon}
        </View>
      </View>
    </ThemeBackground>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 16,
  },
  inputTextContainer: {
    flex: 1,
    paddingVertical: 8,
  },
  label: {
    fontSize: 13,
    marginBottom: -6,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 38,
    padding: 0,
    fontSize: 16,
  },
  multilineInput: {
    paddingVertical: 8,
    textAlignVertical: "top",
    minHeight: 70,
  },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
