import { SnackbarHost } from "@/components/Snackbar";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import "@/i18n"; // Initialize i18next once at app startup
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from "react-native-safe-area-context";
import { AuthProvider } from "@/providers/AuthProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { TabBarProvider } from "@/providers/TabBarProvider";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Fast Refresh can evaluate this module more than once.
});

export default function RootLayout() {
  const [areFontsLoaded, fontError] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (fontError) {
      throw fontError;
    }
  }, [fontError]);

  const { isDark } = useTheme();

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <QueryProvider>
          <AuthProvider areFontsReady={areFontsLoaded}>
            <TabBarProvider>
              <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
                <StatusBar style={isDark ? "light" : "dark"} />
                <RootLayoutNav />
                <SnackbarHost />
              </ThemeProvider>
            </TabBarProvider>
          </AuthProvider>
        </QueryProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

function RootLayoutNav() {
  const { isSignedIn, hasCompletedOnboarding } = useAuth();

  return (
    <Stack>
      <Stack.Protected guard={isSignedIn && hasCompletedOnboarding}>
        <Stack.Screen
          name="(drawer)"
          options={{ headerShown: false, animation: "fade" }}
        />
        <Stack.Screen
          name="new-post"
          options={{
            presentation: "modal",
            animation: Platform.select({
              android: "fade_from_bottom",
              default: "none",
            }),
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen
          name="sign-in"
          options={{ headerShown: false, animation: "fade_from_bottom" }}
        />
      </Stack.Protected>
      <Stack.Protected guard={isSignedIn && !hasCompletedOnboarding}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
