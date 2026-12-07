import { useCallback, useEffect, useRef } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import R, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { springConfig } from "@/utils/springConfig";

const THRESHOLD_TRANSLATE_Y_FOR_CLOSING = -20;
const COEFFICIENT = 0.25;
const SNACKBAR_HEIGHT = 60;

type Props = {
  id: string;
  opened: boolean;
  text: string;
  icon?: ({ color, size }: { color: string; size: number }) => React.ReactNode;
  buttonText?: string;
  onPressButton?: () => void;
  close: () => void;
  onCloseCompletely: (id: string) => void;
};

export const Snackbar: React.FC<Props> = ({
  id,
  opened,
  text,
  icon,
  buttonText,
  onPressButton,
  close,
  onCloseCompletely,
}) => {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const basePosition = -(SNACKBAR_HEIGHT + 10);
  const openPosition = insets.top;

  const { colors } = useTheme();
  const initialized = useSharedValue(false);
  // Whether the snackbar is about to close (Có đang chuẩn bị đóng hay không)
  const willClose = useSharedValue<boolean>(false);
  // Screen Y coordinate when panning starts; null when not touching (Tọa độ Y trên màn hình khi bắt đầu kéo; là null khi không chạm)
  const panStartY = useSharedValue<number | null>(null);
  // Screen Y coordinate while panning; null when not touching (Tọa độ Y trên màn hình trong lúc kéo; là null khi không chạm)
  const panY = useSharedValue<number | null>(null);
  // Distance dragged while panning; null when not touching (Khoảng cách đang kéo khi pan; là null khi không chạm)
  const panOffset = useDerivedValue(() => {
    if (panStartY.value !== null && panY.value !== null) {
      const diff = panY.value - panStartY.value;
      return diff;
    }
    return null;
  });
  // Snackbar position (Vị trí của Snackbar)
  const translateY = useDerivedValue(() => {
    // Before opening (Trước khi mở)
    if (opened === false && initialized.value === false) {
      return basePosition;
    }

    // While dragging/holding (Khi đang giữ và kéo)
    if (panOffset.value !== null) {
      const offset = panOffset.value;
      const v = offset < 0 ? offset : offset * COEFFICIENT;
      return openPosition + v;
    }

    // When closing: animate back to the closed position (Khi chuẩn bị đóng: quay về vị trí đã đóng)
    if (willClose.value === true) {
      return withSpring(basePosition, springConfig, () => {
        scheduleOnRN(onCloseCompletely, id);
      });
    }

    // Otherwise: when opening or returning to the open position (Ngược lại: khi mở hoặc quay về vị trí đang mở)
    return withSpring(openPosition, springConfig);
  });

  //
  // Open/close timer (Bộ đếm thời gian đóng/mở)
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
      if (
        panOffset.value &&
        panOffset.value < THRESHOLD_TRANSLATE_Y_FOR_CLOSING
      ) {
        willClose.value = true;
        scheduleOnRN(close);
      }
      panStartY.value = null;
      panY.value = null;
    })
    .onFinalize(() => {
      scheduleOnRN(restartCloseTimer, 2000);
    });

  //
  // Effects
  //
  useEffect(() => {
    // When opening
    if (opened) {
      willClose.value = false;
      restartCloseTimer(5000);
    }

    // When closing
    if (!opened && initialized.value) {
      willClose.value = true;
      clearCloseTimer();
    }
  }, [opened, clearCloseTimer, restartCloseTimer, initialized, willClose]);

  useEffect(() => {
    initialized.value = true;
  }, [initialized]);

  //
  // animated style
  //
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <R.View style={[styles.container, { width: windowWidth }, animatedStyle]}>
      <GestureDetector gesture={gesture}>
        <R.View style={[styles.snackbar, { width: windowWidth - 10 * 2 }]}>
          <View style={styles.iconAndText}>
            {!!icon && icon({ color: colors.icon, size: 22 })}
            <ThemedText style={styles.text} numberOfLines={2}>
              {text}
            </ThemedText>
          </View>
          {!!buttonText && (
            <Pressable
              style={({ pressed }) => ({
                opacity: pressed ? 0.5 : 1,
              })}
              onPress={onPressButton}
              hitSlop={10}
            >
              <ThemedText
                style={[styles.button, { color: colors.primary }]}
                onPress={onPressButton}
              >
                {buttonText}
              </ThemedText>
            </Pressable>
          )}
        </R.View>
      </GestureDetector>
    </R.View>
  );
};

Snackbar.displayName = "Snackbar";

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    alignItems: "center",
  },
  snackbar: {
    backgroundColor: "#fefefe",
    height: SNACKBAR_HEIGHT,
    maxWidth: 600,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#aeaeae",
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
