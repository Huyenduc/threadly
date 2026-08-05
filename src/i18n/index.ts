import { languageAtom } from "@/state/global";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en";
import vi from "./locales/vi";

const resources = {
  en,
  vi,
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: languageAtom.get(), // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
export type LanguageCode = keyof typeof resources;

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  {
    code: "vi",
    label: "Tiếng Việt",
  },
  {
    code: "en",
    label: "English",
  },
] as const;
