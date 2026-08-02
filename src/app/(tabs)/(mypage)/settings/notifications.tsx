import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useThemeColor";
import { StyleSheet, Text } from "react-native";

export default function NotificationsScreen() {
  const { colors } = useTheme();

  return (
    <ThemedView style={styles.screen}>
      <Text style={[styles.text, { color: colors.text }]}>
        Notification settings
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
