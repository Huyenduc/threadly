import { Drawer } from "expo-router/drawer";
import { useTranslation } from "react-i18next";

export default function DrawerLayout() {
  const { t } = useTranslation();

  return (
    <Drawer screenOptions={{ drawerType: "back", overlayColor: "transparent" }}>
      <Drawer.Screen
        name="index" // This is the name of the page and must match the url from root
        options={{
          drawerLabel: t("home.title"),
          title: t("drawer.overview"),
        }}
      />
      <Drawer.Screen
        name="user/[id]" // This is the name of the page and must match the url from root
        options={{
          drawerLabel: t("drawer.user"),
          title: t("drawer.overview"),
        }}
      />
    </Drawer>
  );
}
