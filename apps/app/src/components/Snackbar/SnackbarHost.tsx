import { useAtomValue, useSetAtom } from "jotai";
import { useCallback } from "react";
import { useSnackbar } from "./Hook";
import { Snackbar } from "./Snackbar";
import { activeSnackbarIdAtom, snackbarsAtom } from "./state";

export const SnackbarHost = () => {
  const snackbars = useAtomValue(snackbarsAtom);
  const activeSnackbarId = useAtomValue(activeSnackbarIdAtom);
  const setSnackbars = useSetAtom(snackbarsAtom);
  const { hide } = useSnackbar();

  const close = useCallback(() => {
    hide();
  }, [hide]);

  const onCloseCompletely = useCallback(
    (id: string) => {
      setSnackbars((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [setSnackbars],
  );

  return (
    <>
      {Object.entries(snackbars).map(([id, meta]) => (
        <Snackbar
          key={id}
          id={id}
          {...meta}
          isOpen={activeSnackbarId === id}
          close={close}
          onCloseCompletely={onCloseCompletely}
        />
      ))}
    </>
  );
};
