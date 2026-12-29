import { memo, useCallback, useEffect, useMemo } from "react";
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import R, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { ThemedText } from "@/components/ThemedText";
import { TAB_BAR_HEIGHT } from "@/constants/tabBar";
import { useTheme } from "@/hooks/useTheme";
import { springConfig } from "@/utils/springConfig";
import { Duration, MAX_VISIBLE_STACK, type SnackbarMeta } from "./state";

const CLOSE_SWIPE_THRESHOLD = 20;
const COEFFICIENT = 0.25;
const SNACKBAR_HEIGHT = 60;
const STACK_OFFSET = 10;
const STACK_SCALE_STEP = 0.05;
const CLOSE_BASE_DURATION = 280;
const CLOSE_MAX_DURATION = 480;
const CLOSE_MIN_OPACITY = 0.2;

function getCloseDuration(height: number) {
  "worklet";
  return Math.min(
    CLOSE_MAX_DURATION,
    Math.round(CLOSE_BASE_DURATION + height * 0.5),
  );
}

type Props = SnackbarMeta & {
  id: string;
  isOpen: boolean;
  stackIndex: number;
  zIndex: number;
  frontHeightSV: SharedValue<number>;
  close: (id: string) => void;
  pauseTimer: (id: string) => void;
  resumeTimer: (id: string, duration: Duration) => void;
  onCloseCompletely: (id: string) => void;
};

export const Snackbar: React.FC<Props> = memo(
  ({
    id,
    isOpen,
    stackIndex,
    zIndex,
    frontHeightSV,
    text,
    position = "top",
    duration = Duration.LENGTH_SHORT,
    textColor,
    backgroundColor = "surface",
    numberOfLines = 2,
    icon,
    action,
    close,
    pauseTimer,
    resumeTimer,
    onCloseCompletely,
  }) => {
    const { width: windowWidth } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const isBottom = position === "bottom";
    const openPosition = isBottom
      ? -(insets.bottom + TAB_BAR_HEIGHT)
      : insets.top;

    const { colors } = useTheme();
    const snackbarHeight = useSharedValue(SNACKBAR_HEIGHT);
    const hasMeasuredHeight = useSharedValue(false);
    const stackIndexSV = useSharedValue(stackIndex);
    const initialized = useSharedValue(false);
    const willClose = useSharedValue(false);
    const panOffset = useSharedValue<number | null>(null);

    // Snackbar position
    const translateY = useDerivedValue(() => {
      const basePosition = isBottom
        ? snackbarHeight.value + 10
        : -(snackbarHeight.value + 10);

      const visibleStackIndex = Math.min(
        stackIndexSV.value,
        MAX_VISIBLE_STACK - 1,
      );
      const scaleReduction = visibleStackIndex * STACK_SCALE_STEP;
      const heightDiff =
        stackIndexSV.value > 0 && hasMeasuredHeight.value
          ? Math.max(0, frontHeightSV.value - snackbarHeight.value)
          : 0;
      const stackOffset =
        heightDiff +
        visibleStackIndex * STACK_OFFSET +
        (scaleReduction * snackbarHeight.value) / 2;
      const targetOpenPosition = isBottom
        ? openPosition - stackOffset
        : openPosition + stackOffset;

      // New front item starts off-screen; items revealed behind the stack start in place
      if (
        initialized.value === false ||
        (stackIndexSV.value > 0 && hasMeasuredHeight.value === false)
      ) {
        if (!isOpen) {
          return basePosition;
        }
        return stackIndexSV.value > 0 ? targetOpenPosition : basePosition;
      }

      // While dragging/holding
      if (panOffset.value !== null) {
        const offset = panOffset.value;
        const isClosingDirection = isBottom ? offset > 0 : offset < 0;
        const v = isClosingDirection ? offset : offset * COEFFICIENT;
        return targetOpenPosition + v;
      }

      // When closing (via swipe, timer, or close button): always animate to basePosition
      if (willClose.value === true || isOpen === false) {
        return withTiming(
          basePosition,
          {
            duration: getCloseDuration(snackbarHeight.value),
            easing: Easing.inOut(Easing.cubic),
          },
          (finished) => {
            if (finished) {
              scheduleOnRN(onCloseCompletely, id);
            }
          },
        );
      }

      // Otherwise: when opening or returning to the open position
      return withSpring(targetOpenPosition, springConfig);
    });

    //
    // Gesture
    //
    const gesture = useMemo(
      () =>
        Gesture.Pan()
          .enabled(isOpen && stackIndex === 0)
          .activeOffsetY([-10, 10])
          .onStart(() => {
            scheduleOnRN(pauseTimer, id);
            panOffset.value = 0;
          })
          .onUpdate((event) => {
            panOffset.value = event.translationY;
          })
          .onEnd(() => {
            const shouldClose =
              panOffset.value !== null &&
              (isBottom
                ? panOffset.value > CLOSE_SWIPE_THRESHOLD
                : panOffset.value < -CLOSE_SWIPE_THRESHOLD);
            panOffset.value = null;
            if (shouldClose) {
              willClose.value = true;
              scheduleOnRN(close, id);
            }
          })
          .onFinalize(() => {
            panOffset.value = null;
            if (!willClose.value && duration !== Duration.LENGTH_INDEFINITE) {
              scheduleOnRN(resumeTimer, id, duration);
            }
          }),
      [
        id,
        isOpen,
        stackIndex,
        isBottom,
        duration,
        close,
        pauseTimer,
        resumeTimer,
        panOffset,
        willClose,
      ],
    );

    //
    // Effects
    //
    useEffect(() => {
      initialized.value = true;
    }, [initialized]);

    useEffect(() => {
      stackIndexSV.value = stackIndex;
      if (isOpen && stackIndex === 0 && hasMeasuredHeight.value) {
        frontHeightSV.value = snackbarHeight.value;
      }
    }, [
      isOpen,
      stackIndex,
      stackIndexSV,
      frontHeightSV,
      snackbarHeight,
      hasMeasuredHeight,
    ]);

    const onLayout = useCallback(
      (e: LayoutChangeEvent) => {
        const height = e.nativeEvent.layout.height;
        snackbarHeight.value = height;
        hasMeasuredHeight.value = true;
        if (isOpen && stackIndex === 0) {
          frontHeightSV.value = height;
        }
      },
      [snackbarHeight, hasMeasuredHeight, isOpen, stackIndex, frontHeightSV],
    );

    const handleActionPress = useCallback(() => {
      if (action?.closeOnPress !== false) {
        close(id);
      }
      action?.onPress?.();
    }, [action, close, id]);

    //
    // animated style
    //
    const scale = useDerivedValue(() => {
      const visibleStackIndex = Math.min(
        stackIndexSV.value,
        MAX_VISIBLE_STACK - 1,
      );
      const targetScale = 1 - visibleStackIndex * STACK_SCALE_STEP;
      if (initialized.value === false) {
        return targetScale;
      }
      return withSpring(targetScale, springConfig);
    });

    const opacity = useDerivedValue(() => {
      if (
        (!isOpen && !initialized.value) ||
        (stackIndexSV.value > 0 &&
          (!initialized.value || !hasMeasuredHeight.value))
      ) {
        return 0;
      }
      if (panOffset.value !== null) {
        const dragDistance = Math.max(
          0,
          isBottom ? panOffset.value : -panOffset.value,
        );
        const progress = Math.min(1, dragDistance / (snackbarHeight.value * 2));
        return 1 - progress * (1 - CLOSE_MIN_OPACITY);
      }
      if (willClose.value || !isOpen) {
        return withTiming(CLOSE_MIN_OPACITY, {
          duration: getCloseDuration(snackbarHeight.value),
          easing: Easing.in(Easing.quad),
        });
      }
      return withSpring(
        stackIndexSV.value >= MAX_VISIBLE_STACK ? 0 : 1,
        springConfig,
      );
    });

    const animatedStyle = useAnimatedStyle(() => {
      return {
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }, { scale: scale.value }],
      };
    });

    return (
      <R.View
        pointerEvents={isOpen && stackIndex === 0 ? "box-none" : "none"}
        style={[
          styles.container,
          isBottom ? { bottom: 0 } : { top: 0 },
          { width: windowWidth, zIndex },
          animatedStyle,
        ]}
      >
        <GestureDetector gesture={gesture}>
          <R.View
            onLayout={onLayout}
            style={[
              styles.snackbar,
              {
                width: windowWidth - 10 * 2,
                backgroundColor: colors[backgroundColor],
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.iconAndText}>
              {!!icon &&
                icon({
                  color: textColor ? colors[textColor] : colors.icon,
                  size: 22,
                })}
              <ThemedText
                style={[
                  styles.text,
                  textColor ? { color: colors[textColor] } : undefined,
                ]}
                numberOfLines={numberOfLines}
              >
                {text}
              </ThemedText>
            </View>
            {!!action && (
              <Pressable
                style={({ pressed }) => ({
                  opacity: pressed ? 0.5 : 1,
                })}
                onPress={handleActionPress}
                hitSlop={10}
              >
                <ThemedText
                  style={[
                    styles.button,
                    { color: colors[action.textColor ?? "primary"] },
                  ]}
                >
                  {action.text}
                </ThemedText>
              </Pressable>
            )}
          </R.View>
        </GestureDetector>
      </R.View>
    );
  },
);

Snackbar.displayName = "Snackbar";

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    alignItems: "center",
  },
  snackbar: {
    minHeight: SNACKBAR_HEIGHT,
    maxWidth: 600,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  iconAndText: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  text: {
    flex: 1,
  },
  button: {
    fontWeight: "bold",
    marginLeft: 15,
  },
});
