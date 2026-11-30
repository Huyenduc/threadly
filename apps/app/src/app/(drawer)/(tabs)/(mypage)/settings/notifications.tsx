import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { ThemeBackground } from "@/components/ThemeBackground";
import { ThemedText } from "@/components/ThemedText";

export default function NotificationsScreen() {
  const { t } = useTranslation();

  return (
    <ThemeBackground style={styles.screen}>
      <ThemedText>{t("notifications.description")}</ThemedText>
    </ThemeBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
  },
});
