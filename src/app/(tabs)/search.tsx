import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export default function SearchScreen() {
  const { t } = useTranslation();

  return (
    <View>
      <Text>{t("search.screen")}</Text>
    </View>
  );
}
