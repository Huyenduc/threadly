import { useSetAtom } from "jotai";
import { useCallback, useMemo } from "react";
import { sleep } from "@/utils/sleep";
import {
  clearSnackbarTimer,
  Duration,
  type SnackbarMeta,
  snackbarsAtom,
  snackbarTimers,
} from "./state";

export const useSnackbar = () => {
  const setSnackbars = useSetAtom(snackbarsAtom);

  const hide = useCallback(
    async (id?: string) => {
      await sleep(0);
      setSnackbars((prev) => {
        const target = id
          ? prev.find((item) => item.id === id && item.isOpen)
          : prev.findLast((item) => item.isOpen);

        if (!target) {
          if (id) clearSnackbarTimer(id);
          return prev;
        }

        clearSnackbarTimer(target.id);
        return prev.map((item) =>
          item.id === target.id ? { ...item, isOpen: false } : item,
        );
      });
    },
    [setSnackbars],
  );

  const scheduleTimer = useCallback(
    (id: string, duration: Duration) => {
      clearSnackbarTimer(id);
      if (duration === Duration.LENGTH_INDEFINITE) {
        return;
      }
      const timer = setTimeout(() => {
        snackbarTimers.delete(id);
        hide(id);
      }, duration);
      snackbarTimers.set(id, timer);
    },
    [hide],
  );

  const show = useCallback(
    async (meta: SnackbarMeta) => {
      await sleep(0);
      // ToDo: use Crypto.randomUUID()
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
      const duration = meta.duration ?? Duration.LENGTH_SHORT;
      setSnackbars((prev) => [...prev, { ...meta, id, isOpen: true }]);
      scheduleTimer(id, duration);
      return id;
    },
    [setSnackbars, scheduleTimer],
  );

  return useMemo(
    () => ({
      show,
      hide,
      scheduleTimer,
    }),
    [show, hide, scheduleTimer],
  );
};
