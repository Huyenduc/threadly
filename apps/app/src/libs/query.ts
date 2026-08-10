import { QueryClient } from "@tanstack/react-query";
import type {
  PersistedClient,
  Persister,
} from "@tanstack/react-query-persist-client";
import { QUERY_CACHE_KEY, QUERY_CACHE_MAX_AGE } from "@/constants/query";
import { mmkvStorage } from "@/libs/mmkv";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cached data is considered fresh for five minutes.
      staleTime: 1000 * 60 * 5,
      // Keep inactive data at least as long as the persisted cache.
      gcTime: QUERY_CACHE_MAX_AGE,
      networkMode: "online",
      refetchOnReconnect: true,
      retry: 2,
    },
    mutations: {
      // Offline mutations pause and resume when the device reconnects.
      // Retry stays disabled to avoid duplicating non-idempotent requests.
      networkMode: "online",
      retry: false,
    },
  },
});

export const queryPersister: Persister = {
  persistClient: (client) => {
    mmkvStorage.set(QUERY_CACHE_KEY, JSON.stringify(client));
  },
  restoreClient: () => {
    const cachedClient = mmkvStorage.getString(QUERY_CACHE_KEY);

    if (!cachedClient) {
      return undefined;
    }

    try {
      return JSON.parse(cachedClient) as PersistedClient;
    } catch {
      mmkvStorage.remove(QUERY_CACHE_KEY);
      return undefined;
    }
  },
  removeClient: () => {
    mmkvStorage.remove(QUERY_CACHE_KEY);
  },
};

export const clearQueryCache = async () => {
  queryClient.clear();
  await queryPersister.removeClient();
};
