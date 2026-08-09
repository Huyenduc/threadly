import { useTheme } from "@/hooks/useTheme";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import LottieView from "lottie-react-native";
import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

const splashAnimations = {
  light: require("@/assets/lotties/splash-light.json"),
  dark: require("@/assets/lotties/splash-dark.json"),
};

type AnimatedSplashScreenProps = {
  children: ReactNode;
  isAppReady: boolean;
};

SplashScreen.preventAutoHideAsync().catch(() => {
  // Fast refresh can call this more than once.
});

export function AnimatedSplashScreen({
  children,
  isAppReady,
}: AnimatedSplashScreenProps) {
  const [isNativeSplashHidden, setNativeSplashHidden] = useState(false);
  const [isAnimationComplete, setAnimationComplete] = useState(false);
  const { isDark } = useTheme();
  const { t } = useTranslation();

  const isSplashVisible =
    !isAppReady || !isNativeSplashHidden || !isAnimationComplete;

  const handleAnimationLoaded = useCallback(() => {
    SplashScreen.hideAsync().finally(() => {
      setNativeSplashHidden(true);
    });
  }, []);

  return (
    <View style={styles.root}>
      {isAppReady && children}
      {isSplashVisible && (
        <View
          accessibilityLabel={t("common.loadingApplication")}
          accessibilityRole="progressbar"
          style={[styles.container, isDark ? styles.dark : styles.light]}
        >
          <LottieView
            autoPlay
            loop={!isAppReady}
            onAnimationLoaded={handleAnimationLoaded}
            onAnimationFinish={(isCancelled) => {
              if (!isCancelled) {
                setAnimationComplete(true);
              }
            }}
            resizeMode="contain"
            source={splashAnimations[isDark ? "dark" : "light"]}
            style={styles.animation}
          />
        </View>
      )}
      <StatusBar
        style={isSplashVisible ? (isDark ? "light" : "dark") : "auto"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    ...StyleSheet.absoluteFill,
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
