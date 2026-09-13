import { useCallback } from "react";
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  ACTIVE_LABEL_FONT_SIZE,
  ACTIVE_LABEL_TOP,
  INACTIVE_LABEL_FONT_SIZE,
  INACTIVE_LABEL_TOP,
  INPUT_ANIMATION_CONFIG,
} from "./constants";

export const useInputAnimation = (initialHasValue: boolean) => {
  const floatSV = useSharedValue(initialHasValue ? 1 : 0);

  const runFocusAnimation = useCallback(
    (hasText: boolean) => {
      if (!hasText) {
        floatSV.value = withTiming(1, INPUT_ANIMATION_CONFIG);
      }
    },
    [floatSV],
  );

  const runBlurAnimation = useCallback(
    (hasText: boolean) => {
      floatSV.value = withTiming(hasText ? 1 : 0, INPUT_ANIMATION_CONFIG);
    },
    [floatSV],
  );

  const animatedLabelWrapperStyle = useAnimatedStyle(() => ({
    top: interpolate(
      floatSV.value,
      [0, 1],
      [INACTIVE_LABEL_TOP, ACTIVE_LABEL_TOP],
    ),
  }));

  const animatedLabelTextStyle = useAnimatedStyle(() => ({
    fontSize: interpolate(
      floatSV.value,
      [0, 1],
      [INACTIVE_LABEL_FONT_SIZE, ACTIVE_LABEL_FONT_SIZE],
    ),
  }));

  const syncFloatToValue = useCallback(
    (hasText: boolean) => {
      floatSV.value = withTiming(hasText ? 1 : 0, INPUT_ANIMATION_CONFIG);
    },
    [floatSV],
  );

  return {
    animatedLabelTextStyle,
    animatedLabelWrapperStyle,
    runBlurAnimation,
    runFocusAnimation,
    syncFloatToValue,
  };
};
