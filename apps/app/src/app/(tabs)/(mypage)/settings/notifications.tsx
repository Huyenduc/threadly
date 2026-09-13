import { useTranslation } from "react-i18next";
import { StyleSheet, Text } from "react-native";
import { ThemeBackground } from "@/components/ThemeBackground";
import { useTheme } from "@/hooks/useTheme";

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <ThemeBackground style={styles.screen}>
      <Text style={[styles.text, { color: colors.text }]}>
        {t("notifications.description")}
      </Text>
    </ThemeBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
  },
  text: {
    fontSize: 16,
  },
});
