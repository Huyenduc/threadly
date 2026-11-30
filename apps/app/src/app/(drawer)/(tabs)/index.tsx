import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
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
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Animated.ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.container}
      >
        {Array.from({ length: 30 }, (_, index) => `item-${index}`).map(
          (itemKey, index) => (
            <View
              key={itemKey}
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
          ),
        )}
      </Animated.ScrollView>
    </SafeAreaView>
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
