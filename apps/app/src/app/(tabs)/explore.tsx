import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export default function TabTwoScreen() {
  const { t } = useTranslation();

  return (
    <View>
      <Text>{t("activity.screen")}</Text>
    </View>
  );
}
