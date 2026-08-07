import { useTheme } from "@/hooks/useThemeColor";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

export default function SettingsLayout() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: t("settings.title") }} />
      <Stack.Screen name="language" options={{ title: t("language.title") }} />
      <Stack.Screen
        name="notifications"
        options={{ title: t("notifications.title") }}
      />
    </Stack>
  );
}
