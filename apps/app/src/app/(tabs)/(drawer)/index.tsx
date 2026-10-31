import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTabBarAnimation } from "@/hooks/useTabBarAnimation";
import { useTheme } from "@/hooks/useTheme";

export default function HomeScreen() {
  const { handleScroll, scrollRef, showTabBar } = useTabBarAnimation();
  const { colors } = useTheme();
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      showTabBar();
    }, [showTabBar]),
  );

  return (
    <Animated.ScrollView
      ref={scrollRef}
      onScroll={handleScroll}
      scrollEventThrottle={16}
      style={styles.container}
    >
      {/* Test content */}
      {Array.from({ length: 30 }).map((_, index) => (
        <View
          key={`item-${
            // biome-ignore lint/suspicious/noArrayIndexKey: static demo list
            index
          }`}
          style={[
            styles.item,
            {
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <ThemedText style={styles.text}>
            {t("home.item", { number: index + 1 })}
          </ThemedText>
          <ThemedText color="textGray" style={styles.subtext}>
            {t("home.scrollHint")}
          </ThemedText>
        </View>
      ))}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  item: {
    padding: 20,
    borderBottomWidth: 1,
  },
  text: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 5,
  },
  subtext: {
    fontSize: 14,
  },
});
