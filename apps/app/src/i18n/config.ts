import { getLocales } from "expo-localization";
import { languageAtom } from "@/state/global";

export const SUPPORTED_LANGUAGE_CODES = ["en", "vi"] as const;
export type LanguageCode = (typeof SUPPORTED_LANGUAGE_CODES)[number];

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "vi", label: "Tiếng Việt" },
  { code: "en", label: "English" },
];

export const DEFAULT_LANGUAGE: LanguageCode = "en";

function isSupportedLanguage(
  language: string | null,
): language is LanguageCode {
  return (
    language !== null &&
    SUPPORTED_LANGUAGE_CODES.some((supported) => supported === language)
  );
}

export function initializeLanguage(): LanguageCode {
  // Prefer the language previously saved by the user.
  const savedLanguage = languageAtom.get();

  if (isSupportedLanguage(savedLanguage)) {
    return savedLanguage;
  }

  // Use the device language on first launch, or fall back to English.
  const deviceLanguage = getLocales()[0]?.languageCode;
  const initialLanguage = isSupportedLanguage(deviceLanguage)
    ? deviceLanguage
    : DEFAULT_LANGUAGE;

  // Persist the initial choice for subsequent launches.
  languageAtom.set(initialLanguage);

  return initialLanguage;
}
