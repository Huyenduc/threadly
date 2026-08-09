import type { LanguageCode } from "@/i18n/config";
import { atomWithMMKV } from "@/libs/mmkv";

export const languageAtom = atomWithMMKV<LanguageCode | null>("language", null);
