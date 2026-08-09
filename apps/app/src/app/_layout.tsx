import { AnimatedSplashScreen } from "@/components/AnimatedSplashScreen";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import "@/i18n"; // Initialize i18next once at app startup
import { AuthProvider } from "@/providers/AuthProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { TabBarProvider } from "@/providers/TabBarProvider";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router/react-navigation";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

function AppLayout() {
  const { isDark } = useTheme();
  const { isLoading: isAuthLoading, isSignedIn, user } = useAuth();
  const [areFontsLoaded, fontError] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });
  const isAppReady = !isAuthLoading && (areFontsLoaded || fontError !== null);

  return (
    <AnimatedSplashScreen isAppReady={isAppReady}>
      <QueryProvider
        authUid={user?.uid ?? null}
        key={user?.uid ?? "signed-out"}
      >
        <TabBarProvider>
          <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
            <RootLayoutNav isSignedIn={isSignedIn} />
          </ThemeProvider>
        </TabBarProvider>
      </QueryProvider>
    </AnimatedSplashScreen>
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
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, animation: "fade" }}
        />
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
        <Stack.Screen
          name="sign-in"
          options={{ headerShown: false, animation: "fade_from_bottom" }}
        />
      </Stack.Protected>
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
