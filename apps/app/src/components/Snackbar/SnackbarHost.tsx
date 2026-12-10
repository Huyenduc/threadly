import { useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import { FullWindowOverlay } from "react-native-screens";
import { isIOS } from "@/utils/device";
import { useSnackbar } from "./Hook";
import { Snackbar } from "./Snackbar";
import { clearSnackbarTimer, MAX_VISIBLE_STACK, snackbarsAtom } from "./state";

export const SnackbarHost = () => {
  const snackbars = useAtomValue(snackbarsAtom);
  const setSnackbars = useSetAtom(snackbarsAtom);
  const { hide, scheduleTimer } = useSnackbar();
  const visibleIdsRef = useRef<Set<string>>(new Set());
  const topFrontHeightSV = useSharedValue(0);
  const bottomFrontHeightSV = useSharedValue(0);

  const onCloseCompletely = useCallback(
    (id: string) => {
      visibleIdsRef.current.delete(id);
      setSnackbars((prev) => prev.filter((item) => item.id !== id));
    },
    [setSnackbars],
  );

  const { renderedItems, stackIndices } = useMemo(() => {
    const indices: Record<string, number> = {};
    const visibleOpenIds = new Set<string>();

    for (const pos of ["top", "bottom"] as const) {
      const visibleOpen = snackbars
        .filter((s) => (s.position ?? "top") === pos && s.isOpen)
        .slice(-MAX_VISIBLE_STACK);

      visibleOpen.forEach((s, idx) => {
        indices[s.id] = visibleOpen.length - 1 - idx;
        visibleOpenIds.add(s.id);
      });
    }

    const items = snackbars.filter(
      (item) =>
        visibleOpenIds.has(item.id) ||
        (!item.isOpen && visibleIdsRef.current.has(item.id)),
    );

    return { renderedItems: items, stackIndices: indices };
  }, [snackbars]);

  useEffect(() => {
    visibleIdsRef.current = new Set(renderedItems.map((item) => item.id));

    const hasUnmountedClosed = snackbars.some(
      (item) => !item.isOpen && !visibleIdsRef.current.has(item.id),
    );
    if (hasUnmountedClosed) {
      setSnackbars((prev) =>
        prev.filter(
          (item) => item.isOpen || visibleIdsRef.current.has(item.id),
        ),
      );
    }
  }, [renderedItems, snackbars, setSnackbars]);

  if (renderedItems.length === 0) {
    return null;
  }

  const content = renderedItems.map((item, index) => {
    const frontHeightSV: SharedValue<number> =
      item.position === "bottom" ? bottomFrontHeightSV : topFrontHeightSV;

    return (
      <Snackbar
        key={item.id}
        {...item}
        stackIndex={stackIndices[item.id] ?? 0}
        zIndex={100 + index}
        frontHeightSV={frontHeightSV}
        close={hide}
        pauseTimer={clearSnackbarTimer}
        resumeTimer={scheduleTimer}
        onCloseCompletely={onCloseCompletely}
      />
    );
  });

  // Render above iOS modals with a single GestureHandlerRootView so stacked swipe gestures & zIndex work together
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

  return <>{content}</>;
};
