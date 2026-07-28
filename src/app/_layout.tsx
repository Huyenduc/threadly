import { AnimatedSplashScreen } from "@/components/AnimatedSplashScreen";
import { TabBarProvider } from "@/contexts/TabBarContext";
import { useAuth } from "@/hooks/useAuth";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isLoading: isAuthLoading, isSignedIn } = useAuth();
  const [hasAnimationFinished, setHasAnimationFinished] = useState(false);
  const [isNativeSplashHidden, setIsNativeSplashHidden] = useState(false);
  useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });
  const isAnimatedSplashVisible =
    isAuthLoading || !hasAnimationFinished || !isNativeSplashHidden;

  const handleSplashLayout = useCallback(() => {
    SplashScreen.hideAsync().finally(() => {
      setIsNativeSplashHidden(true);
    });
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <TabBarProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          {isAnimatedSplashVisible ? (
            <AnimatedSplashScreen
              colorScheme={colorScheme === "dark" ? "dark" : "light"}
              loop={isAuthLoading}
              onAnimationFinish={() => setHasAnimationFinished(true)}
              onLayout={handleSplashLayout}
            />
          ) : (
            <RootLayoutNav isSignedIn={isSignedIn} />
          )}
          <StatusBar
            style={
              isAnimatedSplashVisible
                ? colorScheme === "dark"
                  ? "light"
                  : "dark"
                : "auto"
            }
          />
        </ThemeProvider>
      </TabBarProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

function RootLayoutNav({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <Stack>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="new-post"
          options={{
            headerShown: false,
            presentation: "modal",
            animation: "slide_from_bottom",
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
