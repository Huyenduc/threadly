import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useThemeColor";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text } from "react-native";

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <ThemedView style={styles.screen}>
      <Text style={[styles.text, { color: colors.text }]}>
        {t("notifications.description")}
      </Text>
    </ThemedView>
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
