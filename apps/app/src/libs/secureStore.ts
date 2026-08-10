import * as SecureStore from "expo-secure-store";
import { atomWithStorage, createJSONStorage } from "jotai/utils";
import { Platform } from "react-native";

const stringStorage = {
  getItem: async (key: string) => {
    if (Platform.OS !== "web") {
      return SecureStore.getItemAsync(key);
    }

    return typeof localStorage === "undefined"
      ? null
      : localStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS !== "web") {
      await SecureStore.setItemAsync(key, value);
      return;
    }

    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
    }
  },
  removeItem: async (key: string) => {
    if (Platform.OS !== "web") {
      await SecureStore.deleteItemAsync(key);
      return;
    }

    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(key);
    }
  },
};

export const atomWithSecureStore = <T>(key: string, initialValue: T) =>
  atomWithStorage(
    key,
    initialValue,
    createJSONStorage<T>(() => stringStorage),
    { getOnInit: true },
  );
