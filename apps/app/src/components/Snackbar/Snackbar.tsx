import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import R, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import { scheduleOnRN } from "react-native-worklets";
import { ThemedText } from "@/components/ThemedText";
import { TAB_BAR_HEIGHT } from "@/constants/tabBar";
import { useTheme } from "@/hooks/useTheme";
import { isIOS } from "@/utils/device";
import { springConfig } from "@/utils/springConfig";
import { Duration, type SnackbarMeta } from "./state";

const CLOSE_SWIPE_THRESHOLD = 20;
const COEFFICIENT = 0.25;
const SNACKBAR_HEIGHT = 60;

type Props = SnackbarMeta & {
  id: string;
  isOpen: boolean;
  close: () => void;
  onCloseCompletely: (id: string) => void;
};

export const Snackbar: React.FC<Props> = ({
  id,
  isOpen,
  text,
  position = "top",
  duration = Duration.LENGTH_SHORT,
  textColor,
  backgroundColor = "surface",
  numberOfLines = 2,
  icon,
  action,
  close,
  onCloseCompletely,
}) => {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isBottom = position === "bottom";
  const openPosition = isBottom
    ? -(insets.bottom + TAB_BAR_HEIGHT)
    : insets.top;

  const { colors } = useTheme();
  const snackbarRef = useRef<View>(null);
  const snackbarHeight = useSharedValue(SNACKBAR_HEIGHT);
  const initialized = useSharedValue(false);
  const willClose = useSharedValue<boolean>(false);
  const panStartY = useSharedValue<number | null>(null);
  const panY = useSharedValue<number | null>(null);
  const panOffset = useDerivedValue(() => {
    if (panStartY.value !== null && panY.value !== null) {
      const diff = panY.value - panStartY.value;
      return diff;
    }
    return null;
  });

  // Snackbar position
  const translateY = useDerivedValue(() => {
    const basePosition = isBottom
      ? snackbarHeight.value + 10
      : -(snackbarHeight.value + 10);

    // Start off-screen on initial mount so opening animates from basePosition
    if (initialized.value === false) {
      return basePosition;
    }

    // While dragging/holding
    if (panOffset.value !== null) {
      const offset = panOffset.value;
      const isClosingDirection = isBottom ? offset > 0 : offset < 0;
      const v = isClosingDirection ? offset : offset * COEFFICIENT;
      return openPosition + v;
    }

    // When closing: animate back to the closed position
    if (willClose.value === true) {
      return withSpring(basePosition, springConfig, (finished) => {
        if (finished) {
          scheduleOnRN(onCloseCompletely, id);
        }
      });
    }

    // Stay off-screen if mounted closed without a closing animation
    if (isOpen === false) {
      return basePosition;
    }

    // Otherwise: when opening or returning to the open position
    return withSpring(openPosition, springConfig);
  });

  //
  // Open/close timer
  //
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const restartCloseTimer = useCallback(
    (time: number) => {
      clearTimeout(closeTimer.current);
      closeTimer.current = setTimeout(() => {
        close();
      }, time);
    },
    [close],
  );
  const clearCloseTimer = useCallback(() => {
    clearTimeout(closeTimer.current);
  }, []);

  //
  // Gesture
  //
  const gesture = Gesture.Pan()
    .onStart((event) => {
      scheduleOnRN(clearCloseTimer);
      panStartY.value = event.absoluteY;
    })
    .onUpdate((event) => {
      panY.value = event.absoluteY;
    })
    .onEnd(() => {
      const shouldClose =
        panOffset.value !== null &&
        (isBottom
          ? panOffset.value > CLOSE_SWIPE_THRESHOLD
          : panOffset.value < -CLOSE_SWIPE_THRESHOLD);
      panStartY.value = null;
      panY.value = null;
      if (shouldClose) {
        willClose.value = true;
        scheduleOnRN(close);
      }
    })
    .onFinalize(() => {
      if (!willClose.value && duration !== Duration.LENGTH_INDEFINITE) {
        scheduleOnRN(restartCloseTimer, duration);
      }
    });

  //
  // Effects
  //
  useEffect(() => {
    // When opening
    if (isOpen) {
      willClose.value = false;
      if (duration !== Duration.LENGTH_INDEFINITE) {
        restartCloseTimer(duration);
      }
    }

    // When closing
    if (!isOpen && initialized.value) {
      willClose.value = true;
      clearCloseTimer();
    }
  }, [
    isOpen,
    duration,
    clearCloseTimer,
    restartCloseTimer,
    initialized,
    willClose,
  ]);

  useEffect(() => {
    initialized.value = true;
    return () => {
      clearCloseTimer();
    };
  }, [initialized, clearCloseTimer]);

  // Update snackbar height when layout changes
  useLayoutEffect(() => {
    const rect = snackbarRef.current?.getBoundingClientRect();
    if (rect) {
      snackbarHeight.value = rect.height;
    }
  }, [snackbarHeight]);

  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      snackbarHeight.value = e.nativeEvent.layout.height;
    },
    [snackbarHeight],
  );

  //
  // animated style
  //
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const content = useMemo(
    () => (
      <R.View
        style={[
          styles.container,
          isBottom ? { bottom: 0 } : { top: 0 },
          { width: windowWidth },
          animatedStyle,
        ]}
      >
        <GestureDetector gesture={gesture}>
          <R.View
            ref={snackbarRef}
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
                onPress={action.onPress}
                hitSlop={10}
              >
                <ThemedText
                  style={[
                    styles.button,
                    { color: colors[action.textColor ?? "primary"] },
                  ]}
                  onPress={action.onPress}
                >
                  {action.text}
                </ThemedText>
              </Pressable>
            )}
          </R.View>
        </GestureDetector>
      </R.View>
    ),
    [
      isBottom,
      windowWidth,
      animatedStyle,
      gesture,
      onLayout,
      colors,
      backgroundColor,
      icon,
      textColor,
      numberOfLines,
      text,
      action,
    ],
  );

  // Render above iOS modals with GestureHandlerRootView so swipe gestures work
  if (isIOS) {
    return (
      <FullWindowOverlay>
        <GestureHandlerRootView
          style={StyleSheet.absoluteFill}
          pointerEvents="box-none"
        >
          {content}
        </GestureHandlerRootView>
      </FullWindowOverlay>
    );
  }

  return content;
};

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
