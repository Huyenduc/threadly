import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { initializeLanguage, type LanguageCode } from "./config";
import en, { type TranslationSchema } from "./locales/en";
import vi from "./locales/vi";

type Resources = Record<LanguageCode, { translation: TranslationSchema }>;

const resources = {
  en: { translation: en },
  vi: { translation: vi },
} satisfies Resources;

const initialLanguage = initializeLanguage();

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: initialLanguage, // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
