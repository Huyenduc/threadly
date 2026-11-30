import { MaterialCommunityIcons } from "@expo/vector-icons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Octicons from "@expo/vector-icons/Octicons";
import { Tabs, useRouter } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { BottomTabBar } from "expo-router/js-tabs";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HapticTab } from "@/components/HapticTab";
import { TAB_BAR_HEIGHT } from "@/constants/tabBar";
import {
  useShowTabBar,
  useTabBarAnimatedStyle,
} from "@/hooks/useTabBarAnimation";
import { useTheme } from "@/hooks/useTheme";

function AnimatedTabBar(props: BottomTabBarProps) {
  const animatedStyle = useTabBarAnimatedStyle();
  const showTabBar = useShowTabBar();
  const previousTabIndex = useRef(-1);

  useEffect(() => {
    if (previousTabIndex.current !== props.state.index) {
      previousTabIndex.current = props.state.index;
      showTabBar();
    }
  }, [props.state.index, showTabBar]);

  return (
    <Animated.View style={[styles.tabBarContainer, animatedStyle]}>
      <BottomTabBar {...props} />
    </Animated.View>
  );
}

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View
      style={[styles.sceneContainer, { backgroundColor: colors.background }]}
    >
      <Tabs
        tabBar={(props) => <AnimatedTabBar {...props} />}
        screenOptions={{
          tabBarActiveTintColor: colors.icon,
          headerShown: false,
          tabBarShowLabel: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            backgroundColor: colors.background,
            height: TAB_BAR_HEIGHT,
            paddingTop: 10,
            ...(insets.bottom === 0 ? { paddingBottom: 3 } : {}),
            borderColor: "transparent",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t("home.title"),
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons
                size={31}
                name={focused ? "home" : "home-outline"}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: t("search.title"),
            tabBarIcon: ({ color }) => (
              <Octicons name="search" size={28} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="empty"
          options={{
            title: t("newPost.title"),
            tabBarIcon: ({ color }) => (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 10,
                  width: 50,
                  height: 40,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Octicons size={26} name={"plus"} color={color} />
              </View>
            ),
          }}
          listeners={() => ({
            tabPress: (e) => {
              // Prevent default action
              e.preventDefault();
              // Navigate to the modal new-post screen
              router.push("/new-post");
            },
          })}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: t("activity.title"),
            tabBarIcon: ({ color, size, focused }) => (
              <Octicons
                size={size}
                name={focused ? "heart-fill" : "heart"}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(mypage)"
          options={{
            title: t("profile.title"),
            tabBarIcon: ({ color, size, focused }) => (
              <FontAwesome6
                size={size}
                name={focused ? "user-large" : "user"}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  sceneContainer: {
    flex: 1,
    borderLeftWidth: 0,
    borderColor: "transparent",
  },
  tabBarContainer: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
  },
});
