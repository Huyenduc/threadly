import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import LottieView from "lottie-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";

const splashAnimations = {
  light: require("@/assets/lotties/splash-light.json"),
  dark: require("@/assets/lotties/splash-dark.json"),
};

type AppLoadingScreenProps = {
  isLoading: boolean;
  onAnimationFinish: () => void;
};

export function AppLoadingScreen({
  isLoading,
  onAnimationFinish,
}: AppLoadingScreenProps) {
  const { isDark } = useTheme();
  const { t } = useTranslation();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // The native splash may already be hidden during Fast Refresh.
    });
  }, []);

  return (
    <View
      accessibilityLabel={t("common.loadingApplication")}
      accessibilityRole="progressbar"
      style={[styles.container, isDark ? styles.dark : styles.light]}
    >
      <LottieView
        autoPlay
        loop={isLoading}
        onAnimationFinish={(isCancelled) => {
          if (!isCancelled && !isLoading) {
            onAnimationFinish();
          }
        }}
        resizeMode="contain"
        source={splashAnimations[isDark ? "dark" : "light"]}
        style={styles.animation}
      />
      <StatusBar style={isDark ? "light" : "dark"} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  animation: {
    height: 200,
    width: 200,
  },
  light: {
    backgroundColor: "#FFFFFF",
  },
  dark: {
    backgroundColor: "#000000",
  },
});
