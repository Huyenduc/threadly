import { QUERY_CACHE_BUSTER, QUERY_CACHE_MAX_AGE } from "@/constants/query";
import { queryClient, queryPersister } from "@/libs/query";
import NetInfo from "@react-native-community/netinfo";
import { focusManager, onlineManager } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import type { PropsWithChildren } from "react";
import { AppState } from "react-native";

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => {
    setOnline(
      state.isConnected === true && state.isInternetReachable !== false,
    );
  }),
);

focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener("change", (state) => {
    setFocused(state === "active");
  });

  return () => subscription.remove();
});

type QueryProviderProps = PropsWithChildren<{
  authUid: string | null;
}>;

export function QueryProvider({ children, authUid }: QueryProviderProps) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: queryPersister,
        maxAge: QUERY_CACHE_MAX_AGE,
        buster: `${QUERY_CACHE_BUSTER}:${authUid ?? "signed-out"}`,
      }}
      // Resume paused mutations when the app comes back online.
      onSuccess={() => queryClient.resumePausedMutations()}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
