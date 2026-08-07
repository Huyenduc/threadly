import { AnimatedSplashScreen } from "@/components/AnimatedSplashScreen";
import { TabBarProvider } from "@/contexts/TabBarContext";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useThemeColor";
import "@/i18n"; // Initialize i18next once at app startup
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  const { isDark } = useTheme();
  const { isLoading: isAuthLoading, isSignedIn } = useAuth();
  const [areFontsLoaded, fontError] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });
  const isAppReady = !isAuthLoading && (areFontsLoaded || fontError !== null);

  return (
    <GestureHandlerRootView style={styles.root}>
      <TabBarProvider>
        <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
          <AnimatedSplashScreen isAppReady={isAppReady}>
            <RootLayoutNav isSignedIn={isSignedIn} />
          </AnimatedSplashScreen>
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
