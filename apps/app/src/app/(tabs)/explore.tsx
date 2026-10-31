import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ThemedText } from "@/components/ThemedText";

export default function TabTwoScreen() {
  const { t } = useTranslation();

  return (
    <View>
      <ThemedText>{t("activity.screen")}</ThemedText>
    </View>
  );
}
