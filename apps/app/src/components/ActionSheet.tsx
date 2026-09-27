import BottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { Fragment, useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ActionSheetIOS,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/useTheme";
import { isAndroid, isIOS } from "@/utils/device";

export type ActionSheetAction = {
  id: string;
  label: string;
  onPress: () => void | Promise<void>;
  destructive?: boolean;
  disabled?: boolean;
};

export type ActionSheetProps = {
  visible: boolean;
  actions: readonly ActionSheetAction[];
  cancelLabel?: string;
  hideCancelButton?: boolean;
  onClose: () => void;
};

export function ActionSheet({
  visible,
  actions,
  onClose,
  hideCancelButton = false,
  cancelLabel,
}: ActionSheetProps) {
  const { colors, isDark } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const hasPresentedIOSRef = useRef(false);
  const { t } = useTranslation();

  const cancelActionLabel = useMemo(
    () => cancelLabel ?? t("common.cancel"),
    [t, cancelLabel],
  );

  useEffect(() => {
    if (!isIOS) {
      return;
    }

    if (!visible) {
      hasPresentedIOSRef.current = false;
      return;
    }

    if (hasPresentedIOSRef.current) {
      return;
    }

    hasPresentedIOSRef.current = true;

    const cancelButtonIndex = actions.length;
    const destructiveButtonIndices = actions.flatMap((action, index) =>
      action.destructive ? [index] : [],
    );
    const disabledButtonIndices = actions.flatMap((action, index) =>
      action.disabled ? [index] : [],
    );

    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: [...actions.map((action) => action.label), cancelActionLabel],
        cancelButtonIndex,
        destructiveButtonIndex: destructiveButtonIndices,
        disabledButtonIndices,
        userInterfaceStyle: isDark ? "dark" : "light",
      },
      (buttonIndex) => {
        const selectedAction = actions[buttonIndex];
        onClose();

        if (selectedAction && !selectedAction.disabled) {
          void selectedAction.onPress();
        }
      },
    );
  }, [actions, cancelActionLabel, isDark, onClose, visible]);

  useEffect(() => {
    if (!isAndroid) {
      return;
    }

    if (!visible) {
      bottomSheetRef.current?.close();
      return;
    }

    const animationFrame = requestAnimationFrame(() => {
      bottomSheetRef.current?.expand();
    });

    return () => cancelAnimationFrame(animationFrame);
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.65}
        pressBehavior="close"
      />
    ),
    [],
  );

  const handleSheetClose = useCallback(() => {
    if (visible) {
      onClose();
    }
  }, [onClose, visible]);

  const handleActionPress = useCallback(
    (action: ActionSheetAction) => {
      onClose();
      void action.onPress();
    },
    [onClose],
  );

  if (!isAndroid) {
    return null;
  }

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      animateOnMount={false}
      backdropComponent={renderBackdrop}
      backgroundStyle={[
        styles.sheetBackground,
        { backgroundColor: colors.background },
      ]}
      enableDynamicSizing
      enablePanDownToClose
      handleIndicatorStyle={[
        styles.handleIndicator,
        { backgroundColor: colors.textGray },
      ]}
      handleStyle={styles.handleContainer}
      onClose={handleSheetClose}
    >
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(24, bottom + 16) },
        ]}
      >
        <View style={[styles.group, { backgroundColor: colors.surface }]}>
          {actions.map((action, index) => (
            <Fragment key={action.id}>
              {index > 0 ? (
                <View
                  style={[styles.divider, { backgroundColor: colors.border }]}
                />
              ) : null}

              <Pressable
                accessibilityRole="button"
                disabled={action.disabled}
                onPress={() => handleActionPress(action)}
                style={({ pressed }) => [
                  styles.item,
                  {
                    opacity: action.disabled || pressed ? 0.55 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.itemText,
                    {
                      color: action.destructive
                        ? colors.destructive
                        : colors.text,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {action.label}
                </Text>
              </Pressable>
            </Fragment>
          ))}
        </View>

        {!hideCancelButton && (
          <View style={[styles.group, { backgroundColor: colors.surface }]}>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.item,
                { opacity: pressed ? 0.55 : 1 },
              ]}
            >
              <Text style={[styles.cancelText, { color: colors.destructive }]}>
                {cancelActionLabel}
              </Text>
            </Pressable>
          </View>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  handleContainer: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  handleIndicator: {
    width: 32,
    height: 4,
  },
  content: {
    gap: 16,
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  group: {
    overflow: "hidden",
    borderRadius: 16,
  },
  item: {
    alignItems: "flex-start",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  itemText: {
    fontSize: 18,
    fontWeight: "400",
  },
  cancelText: {
    fontSize: 18,
    fontWeight: "600",
  },
});
