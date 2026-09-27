import { useCallback } from "react";
import type { LayoutChangeEvent } from "react-native";
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  ACTIVE_INPUT_GROUP_HEIGHT,
  ACTIVE_LABEL_FONT_SIZE,
  ACTIVE_LABEL_TOP,
  DEFAULT_INPUT_CONTENT_HEIGHT,
  INACTIVE_LABEL_FONT_SIZE,
  INPUT_ANIMATION_CONFIG,
  LABEL_LINE_HEIGHT,
} from "./constants";

export const useInputAnimation = (
  initialHasValue: boolean,
  multiline: boolean,
) => {
  const floatSV = useSharedValue(initialHasValue ? 1 : 0);
  const containerHeightSV = useSharedValue(DEFAULT_INPUT_CONTENT_HEIGHT);

  const animateLabel = useCallback(
    (shouldFloat: boolean) => {
      floatSV.value = withTiming(shouldFloat ? 1 : 0, INPUT_ANIMATION_CONFIG);
    },
    [floatSV],
  );

  const animatedLabelWrapperStyle = useAnimatedStyle(() => ({
    top: interpolate(
      floatSV.value,
      [0, 1],
      [
        Math.max(
          (containerHeightSV.value - LABEL_LINE_HEIGHT) / 2,
          ACTIVE_LABEL_TOP,
        ),
        multiline
          ? ACTIVE_LABEL_TOP
          : Math.max(
              (containerHeightSV.value - ACTIVE_INPUT_GROUP_HEIGHT) / 2,
              ACTIVE_LABEL_TOP,
            ),
      ],
    ),
  }));

  const animatedLabelTextStyle = useAnimatedStyle(() => ({
    fontSize: interpolate(
      floatSV.value,
      [0, 1],
      [INACTIVE_LABEL_FONT_SIZE, ACTIVE_LABEL_FONT_SIZE],
    ),
  }));

  const handleContainerLayout = useCallback(
    ({ nativeEvent }: LayoutChangeEvent) => {
      containerHeightSV.value = nativeEvent.layout.height;
    },
    [containerHeightSV],
  );

  return {
    animateLabel,
    animatedLabelTextStyle,
    animatedLabelWrapperStyle,
    handleContainerLayout,
  };
};
