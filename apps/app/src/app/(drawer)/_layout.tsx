import { usePathname } from "expo-router";
import {
  Drawer,
  type DrawerContentComponentProps,
  useDrawerProgress,
} from "expo-router/drawer";
import { getFocusedRouteNameFromRoute } from "expo-router/react-navigation";
import {
  Bookmark,
  CirclePlus,
  Ghost,
  Heart,
  IdCard,
  Pencil,
} from "lucide-react-native";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { IconButton } from "@/components/IconButton";
import { Separator } from "@/components/Separator";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";

type FeedKey = "forYou" | "following" | "disappearingPosts";

function FeedDrawerContent({ navigation }: DrawerContentComponentProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [selectedFeed, setSelectedFeed] = useState<FeedKey>("forYou");
  const drawerProgress = useDrawerProgress();

  const animatedDrawerStyle = useAnimatedStyle(() => {
    const progress = drawerProgress.value;
    return {
      opacity: interpolate(progress, [0, 1], [0, 1], Extrapolation.CLAMP),
      transform: [
        {
          scale: interpolate(progress, [0, 1], [0.92, 1], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const feedItems: { key: FeedKey; label: string; showGhost?: boolean }[] = [
    { key: "forYou", label: t("drawer.forYou") },
    { key: "following", label: t("drawer.following") },
    {
      key: "disappearingPosts",
      label: t("drawer.disappearingPosts"),
      showGhost: true,
    },
  ];

  const handleSelectFeed = (key: FeedKey) => {
    setSelectedFeed(key);
    navigation.closeDrawer();
  };

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.drawerContainer, { backgroundColor: colors.background }]}
    >
      <Animated.View style={[styles.animatedContent, animatedDrawerStyle]}>
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>
            {t("drawer.feeds")}
          </ThemedText>
          <View style={styles.headerActions}>
            <IconButton
              Icon={CirclePlus}
              color={colors.textGray}
              size={22}
              onPress={() => navigation.closeDrawer()}
            />
            <IconButton
              Icon={Pencil}
              color={colors.textGray}
              size={20}
              onPress={() => navigation.closeDrawer()}
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.closeDrawer()}
          style={({ pressed }) => [
            styles.algoCard,
            {
              borderColor: colors.border,
              backgroundColor: colors.background,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <ThemedText style={styles.feedItemLabel}>
            {t("drawer.yourAlgo")}
          </ThemedText>
          <IdCard color={colors.icon} size={22} />
        </Pressable>

        <View style={styles.quickActionsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("drawer.liked")}
            onPress={() => navigation.closeDrawer()}
            style={({ pressed }) => [
              styles.quickActionButton,
              {
                borderColor: colors.border,
                backgroundColor: colors.background,
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <Heart color={colors.icon} size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("drawer.saved")}
            onPress={() => navigation.closeDrawer()}
            style={({ pressed }) => [
              styles.quickActionButton,
              {
                borderColor: colors.border,
                backgroundColor: colors.background,
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <Bookmark color={colors.icon} size={20} />
          </Pressable>
        </View>

        <View
          style={[
            styles.feedCard,
            {
              borderColor: colors.border,
              backgroundColor: colors.background,
            },
          ]}
        >
          {feedItems.map((item, index) => {
            const isSelected = selectedFeed === item.key;

            return (
              <Fragment key={item.key}>
                {index > 0 ? <Separator paddingHorizontal={18} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleSelectFeed(item.key)}
                  style={({ pressed }) => [
                    styles.feedItem,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.feedItemLabel,
                      isSelected && styles.feedItemLabelActive,
                    ]}
                  >
                    {item.label}
                  </ThemedText>
                  {item.showGhost ? (
                    <Ghost color={colors.icon} size={20} />
                  ) : null}
                </Pressable>
              </Fragment>
            );
          })}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

export default function DrawerLayout() {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isHomePathname = pathname === "/";
  const drawerWidth = Math.round(width * 0.78);

  return (
    <Drawer
      drawerContent={(props) => <FeedDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "back",
        overlayColor: "transparent",
        swipeEnabled: isHomePathname,
        drawerStyle: {
          width: drawerWidth,
          backgroundColor: colors.background,
          borderRightWidth: 0,
        },
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={({ route }) => {
          const focusedTab = getFocusedRouteNameFromRoute(route) ?? "index";
          const canSwipe = isHomePathname && focusedTab === "index";
          
          return {
            swipeEnabled: canSwipe,
            swipeEdgeWidth: canSwipe ? width : 0,
          };
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
  },
  animatedContent: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 16,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  algoCard: {
    minHeight: 54,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickActionButton: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  feedCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  feedItem: {
    minHeight: 56,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  feedItemLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  feedItemLabelActive: {
    fontWeight: "700",
  },
});
