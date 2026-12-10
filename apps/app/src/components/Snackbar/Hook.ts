import { useSetAtom } from "jotai";
import { useCallback, useMemo } from "react";
import {
  activeSnackbarIdAtom,
  type SnackbarMeta,
  snackbarsAtom,
} from "./state";

export const useSnackbar = () => {
  const setSnackbarState = useSetAtom(snackbarsAtom);
  const setActiveSnackbarId = useSetAtom(activeSnackbarIdAtom);

  const show = useCallback(
    (meta: SnackbarMeta) => {
      // ToDo: use Crypto.randomUUID()
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
      setSnackbarState((prev) => ({
        ...prev,
        [id]: meta,
      }));
      setActiveSnackbarId(id);
      return id;
    },
    [setSnackbarState, setActiveSnackbarId],
  );

  const hide = useCallback(
    (id?: string) => {
      setActiveSnackbarId((currentActiveId) => {
        if (!id || currentActiveId === id) {
          return null;
        }
        return currentActiveId;
      });
    },
    [setActiveSnackbarId],
  );

  return useMemo(
    () => ({
      show,
      hide,
    }),
    [show, hide],
  );
};
