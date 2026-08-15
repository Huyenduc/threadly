import { useAtom } from "jotai";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text } from "react-native";
import { Checkbox } from "@/components/Checkbox";
import { ThemeBackground } from "@/components/ThemeBackground";
import { useTheme } from "@/hooks/useTheme";
import { LANGUAGES, type LanguageCode } from "@/i18n/config";
import { languageAtom } from "@/state/global";

export default function Language() {
  const [language, setLanguage] = useAtom(languageAtom.atom);
  const { colors } = useTheme();
  const { i18n } = useTranslation();

  const handleLanguageChange = useCallback(
    (code: LanguageCode) => {
      setLanguage(code);
      i18n.changeLanguage(code);
    },
    [setLanguage, i18n],
  );

  return (
    <ThemeBackground style={styles.container}>
      {LANGUAGES.map((lang) => {
        const isSelected = language === lang.code;
        return (
          <Pressable
            key={lang.code}
            onPress={() => handleLanguageChange(lang.code)}
            disabled={isSelected}
            style={({ pressed }) => [
              styles.languageOption,
              {
                backgroundColor: colors.surface,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.text, fontSize: 16 }}>
              {lang.label}
            </Text>
            <Checkbox value={isSelected} shape="circle" />
          </Pressable>
        );
      })}
    </ThemeBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 20,
  },
  languageOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    padding: 15,
    borderRadius: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
});
