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
  TextInput,
  type TextInputProps,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { useTheme } from "@/hooks/useTheme";
import { IconButton } from "../IconButton";
import { ThemeBackground } from "../ThemeBackground";
import { ThemedText } from "../ThemedText";
import {
  INPUT_LINE_HEIGHT,
  INPUT_WITH_LABEL_PADDING_TOP,
  MULTILINE_INPUT_WITH_LABEL_PADDING_TOP,
} from "./constants";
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
  const hasValue = value.length > 0;

  const {
    animateLabel,
    animatedLabelTextStyle,
    animatedLabelWrapperStyle,
    handleContainerLayout,
  } = useInputAnimation(hasValue, multiline);
  const shouldFloatLabel = isFocused || hasValue;
  const showClearButton = editable && hasValue;
  const inputColors = getInputColors({
    colors,
    editable,
    hasError: Boolean(errorMessage),
  });

  useEffect(() => {
    if (!isFocused) {
      animateLabel(hasValue);
    }
  }, [animateLabel, hasValue, isFocused]);

  const clearButton = useMemo(
    () =>
      showClearButton ? (
        <IconButton
          accessibilityLabel={label ? `Clear ${label}` : "Clear input"}
          Icon={CircleX}
          color={colors.textGray}
          hitSlop={8}
          strokeWidth={2.5}
          onPress={() => onChangeText("")}
          size={17}
        />
      ) : null,
    [colors.textGray, label, onChangeText, showClearButton],
  );

  const renderedRightIcon = useMemo(() => {
    if (hideRightIcon || !editable) {
      return null;
    }

    const withClearButton = (accessory: ReactNode) => (
      <View style={styles.rightIcons}>
        {clearButton}
        {accessory}
      </View>
    );

    if (secureTextEntry) {
      return withClearButton(
        <IconButton
          accessibilityLabel={
            isPasswordVisible ? "Hide password" : "Show password"
          }
          Icon={isPasswordVisible ? EyeOff : Eye}
          color={colors.textGray}
          hitSlop={8}
          strokeWidth={2.5}
          onPress={() => setIsPasswordVisible((visible) => !visible)}
          size={20}
        />,
      );
    }

    if (errorMessage) {
      return withClearButton(
        <IconButton
          accessible={false}
          disabled
          strokeWidth={2.5}
          Icon={CircleAlert}
          color={colors.error}
          size={18}
        />,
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
      return withClearButton(
        <IconButton
          accessible={false}
          disabled
          strokeWidth={2.5}
          Icon={CircleCheck}
          color="#2dbd24"
          size={18}
        />,
      );
    }

    if (rightIcon != null) {
      return rightIcon;
    }

    return clearButton;
  }, [
    clearButton,
    colors.error,
    colors.icon,
    colors.textGray,
    editable,
    errorMessage,
    hideRightIcon,
    isAvailable,
    isChecking,
    isPasswordVisible,
    rightIcon,
    secureTextEntry,
  ]);

  return (
    <View style={styles.wrapper}>
      <ThemeBackground
        style={[
          styles.inputContainer,
          {
            backgroundColor: inputColors.backgroundColor,
            borderColor: inputColors.borderColor,
          },
        ]}
      >
        <View
          onLayout={handleContainerLayout}
          style={styles.inputTextContainer}
        >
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
              {label}
            </Animated.Text>
          )}
          <View style={styles.inputRow}>
            <TextInput
              {...textInputProps}
              accessibilityLabel={accessibilityLabel ?? label}
              editable={editable}
              multiline={multiline}
              onBlur={(event) => {
                setIsFocused(false);
                animateLabel(hasValue);
                onBlur?.(event);
              }}
              onChangeText={onChangeText}
              onFocus={(event) => {
                setIsFocused(true);
                animateLabel(true);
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
              selectionColor={selectionColor ?? colors.primary}
              style={[
                styles.input,
                label && !multiline && styles.inputWithLabel,
                multiline && styles.multilineInput,
                label && multiline && styles.multilineInputWithLabel,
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
        <ThemedText
          color="error"
          accessibilityLiveRegion="polite"
          style={styles.errorMessage}
        >
          {errorMessage}
        </ThemedText>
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
    minHeight: 56,
  },
  inputTextContainer: {
    flex: 1,
    alignSelf: "stretch",
    justifyContent: "center",
  },
  label: {
    position: "absolute",
    left: 0,
    lineHeight: 16,
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: 0,
    fontSize: 16,
    lineHeight: INPUT_LINE_HEIGHT,
  },
  inputWithLabel: {
    paddingTop: INPUT_WITH_LABEL_PADDING_TOP,
  },
  multilineInput: {
    paddingVertical: 6,
    textAlignVertical: "top",
    minHeight: 70,
  },
  multilineInputWithLabel: {
    paddingTop: MULTILINE_INPUT_WITH_LABEL_PADDING_TOP,
    paddingBottom: 8,
  },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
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
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
