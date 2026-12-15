import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ThemedText } from "@/components/ThemedText";

export default function SearchScreen() {
  const { t } = useTranslation();

  return (
    <View>
      <ThemedText>{t("search.screen")}</ThemedText>
    </View>
  );
}
