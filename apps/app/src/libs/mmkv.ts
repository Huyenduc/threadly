import { atomWithStorage, createJSONStorage } from "jotai/utils";
import { createMMKV } from "react-native-mmkv";

export const mmkvStorage = createMMKV();

function getItem(key: string): string | null {
  const value = mmkvStorage.getString(key);
  return value ? value : null;
}

function setItem(key: string, value: string): void {
  mmkvStorage.set(key, value);
}

function removeItem(key: string): void {
  mmkvStorage.remove(key);
}

function subscribe(
  key: string,
  callback: (value: string | null) => void,
): () => void {
  const listener = (changedKey: string) => {
    if (changedKey === key) {
      callback(getItem(key));
    }
  };

  const { remove } = mmkvStorage.addOnValueChangedListener(listener);

  return () => {
    remove();
  };
}

/**
 * Creates a Jotai atom that is synchronized with MMKV storage.
 * @template T The type of the value stored in the atom.
 * @param {string} key The key used to store the value in MMKV.
 * @param {T} initialValue The initial value of the atom.
 * @returns {import("jotai").Atom<T>} A Jotai atom synchronized with MMKV storage.
 */
export const atomWithMMKV = <T>(key: string, initialValue: T) => {
  return {
    atom: atomWithStorage<T>(
      key,
      initialValue,
      createJSONStorage<T>(() => ({
        getItem,
        setItem,
        removeItem,
        subscribe,
      })),
      { getOnInit: true },
    ),
    get: (): T => {
      const str = getItem(key);
      if (str) {
        try {
          return JSON.parse(str) as T;
        } catch {
          return initialValue;
        }
      }
      return initialValue;
    },
    set: (value: T) => {
      setItem(key, JSON.stringify(value));
    },
  };
};
