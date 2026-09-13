import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Eye,
  EyeOff,
} from "lucide-react-native";
import { type FC, type ReactNode, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { useTheme } from "@/hooks/useTheme";
import { IconButton } from "../IconButton";
import { ThemeBackground } from "../ThemeBackground";
import { useInputAnimation } from "./hooks";
import { getInputColors } from "./utils";

export type InputProps = Omit<TextInputProps, "onChangeText" | "value"> & {
  value: string;
  onChangeText: NonNullable<TextInputProps["onChangeText"]>;
  label?: string;
  errorMessage?: string;
  hideRightIcon?: boolean;
  isAvailable?: boolean;
  isChecking?: boolean;
  rightIcon?: ReactNode;
};

export const Input: FC<InputProps> = ({
  accessibilityLabel,
  editable = true,
  errorMessage,
  hideRightIcon = false,
  isAvailable = false,
  isChecking = false,
  label,
  multiline = false,
  onBlur,
  onChangeText,
  onFocus,
  placeholder,
  placeholderTextColor,
  rightIcon,
  selectionColor,
  secureTextEntry = false,
  style,
  value,
  ...textInputProps
}) => {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const {
    animatedLabelTextStyle,
    animatedLabelWrapperStyle,
    runBlurAnimation,
    runFocusAnimation,
    syncFloatToValue,
  } = useInputAnimation(value.length > 0);
  const hasValue = value.length > 0;
  const shouldFloatLabel = isFocused || hasValue;
  const showClearButton = editable && hasValue;
  const inputColors = getInputColors({
    colors,
    editable,
    hasError: Boolean(errorMessage),
  });

  useEffect(() => {
    if (!isFocused) {
      syncFloatToValue(hasValue);
    }
  }, [hasValue, isFocused, syncFloatToValue]);

  const renderedRightIcon = useMemo(() => {
    if (hideRightIcon) {
      return null;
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
          strokeWidth={2.5}
          onPress={() => setIsPasswordVisible((visible) => !visible)}
          size={20}
        />
      );
    }

    if (errorMessage) {
      return (
        <IconButton
          accessible={false}
          disabled
          strokeWidth={2.5}
          Icon={CircleAlert}
          color={colors.error}
          size={18}
        />
      );
    }

    if (isChecking) {
      return (
        <View style={styles.statusIcon}>
          <ActivityIndicator size="small" color={colors.icon} />
        </View>
      );
    }
    if (isAvailable) {
      return (
        <IconButton
          accessible={false}
          disabled
          strokeWidth={2.5}
          Icon={CircleCheck}
          color="#2dbd24"
          size={18}
        />
      );
    }

    if (rightIcon != null) {
      return rightIcon;
    }

    if (showClearButton) {
      return (
        <IconButton
          Icon={CircleX}
          color={colors.textGray}
          hitSlop={8}
          strokeWidth={2.5}
          onPress={() => onChangeText("")}
          size={18}
        />
      );
    }

    return null;
  }, [
    colors.error,
    colors.icon,
    colors.textGray,
    editable,
    errorMessage,
    hideRightIcon,
    isAvailable,
    isChecking,
    isPasswordVisible,
    onChangeText,
    rightIcon,
    secureTextEntry,
    showClearButton,
  ]);

  return (
    <View style={styles.wrapper}>
      <ThemeBackground
        style={[
          styles.inputContainer,
          {
            height: label && !multiline ? 62 : "auto",
            backgroundColor: inputColors.backgroundColor,
            borderColor: inputColors.borderColor,
          },
        ]}
      >
        <View style={styles.inputTextContainer}>
          {label && (
            <Animated.Text
              pointerEvents="none"
              style={[
                styles.label,
                { color: inputColors.labelColor },
                animatedLabelWrapperStyle,
                animatedLabelTextStyle,
              ]}
            >
              {shouldFloatLabel ? label : (placeholder ?? label)}
            </Animated.Text>
          )}
          <View style={[styles.inputRow, label && styles.inputRowWithLabel]}>
            <TextInput
              {...textInputProps}
              accessibilityLabel={accessibilityLabel ?? label}
              editable={editable}
              multiline={multiline}
              onBlur={(event) => {
                setIsFocused(false);
                runBlurAnimation(hasValue);
                onBlur?.(event);
              }}
              onChangeText={onChangeText}
              onFocus={(event) => {
                setIsFocused(true);
                runFocusAnimation(hasValue);
                onFocus?.(event);
              }}
              placeholder={
                label
                  ? shouldFloatLabel && placeholder !== label
                    ? placeholder
                    : undefined
                  : placeholder
              }
              placeholderTextColor={
                editable
                  ? (placeholderTextColor ?? colors.textGray)
                  : colors.disabled
              }
              secureTextEntry={secureTextEntry && !isPasswordVisible}
              selectionColor={selectionColor ?? "#0a73e8"}
              style={[
                styles.input,
                multiline && styles.multilineInput,
                { color: editable ? colors.text : colors.disabled },
                style,
              ]}
              value={value}
            />
            {renderedRightIcon}
          </View>
        </View>
      </ThemeBackground>
      {errorMessage ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.errorMessage, { color: colors.error }]}
        >
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 16,
  },
  inputTextContainer: {
    flex: 1,
    paddingVertical: 6,
  },
  label: {
    position: "absolute",
    left: 0,
    lineHeight: 16,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 38,
    padding: 0,
    fontSize: 16,
  },
  multilineInput: {
    paddingVertical: 6,
    textAlignVertical: "top",
    minHeight: 70,
  },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  inputRowWithLabel: {
    marginTop: 9,
  },
  errorMessage: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
  },
  statusIcon: {
    width: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
