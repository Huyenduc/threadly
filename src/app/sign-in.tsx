import { Colors } from "@/constants/Colors";
import { useAuth } from "@/hooks/useAuth";
import { useColorScheme } from "@/hooks/useColorScheme";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GOOGLE_WEB_CLIENT_ID =
  "210248619580-jopdae58n4g4kmpg3n8p2hlrn2mb4qom.apps.googleusercontent.com";

export default function SignInScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const isDark = colorScheme === "dark";
  const { signIn } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      scopes: ["profile", "email"],
      profileImageSize: 160,
    });
  }, []);

  const handleGoogleSignIn = async () => {
    if (isSigningIn) {
      return;
    }

    try {
      setErrorMessage(null);
      setIsSigningIn(true);

      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const response = await GoogleSignin.signIn();

      if (response.type === "cancelled") {
        return;
      }

      await signIn({
        id: response.data.user.id,
        name: response.data.user.name,
        email: response.data.user.email,
        photo: response.data.user.photo,
      });
    } catch (error) {
      console.error("Google sign-in error:", error);
      setErrorMessage("Could not sign in with Google. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <View style={styles.hero}>
        <View
          style={[
            styles.logoWrap,
            {
              backgroundColor: isDark ? "#1c1c1e" : "#f4f4f5",
              borderColor: colors.border,
            },
          ]}
        >
          <Image
            source={require("../assets/images/icon.png")}
            style={styles.logo}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>Threads</Text>
        <Text style={[styles.subtitle, { color: colors.icon }]}>
          Sign in to continue your conversations, posts, and profile.
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={isSigningIn}
          onPress={handleGoogleSignIn}
          style={({ pressed }) => [
            styles.googleButton,
            {
              backgroundColor: isDark ? "#ffffff" : "#11181c",
              opacity: pressed || isSigningIn ? 0.82 : 1,
            },
          ]}
        >
          <View style={styles.googleIconWrap}>
            {isSigningIn ? (
              <ActivityIndicator color="#4285f4" size="small" />
            ) : (
              <Image
                contentFit="contain"
                source={require("../assets/icons/google.svg")}
                style={styles.googleIcon}
              />
            )}
          </View>
          <Text
            style={[
              styles.googleButtonText,
              { color: isDark ? "#11181c" : "#ffffff" },
            ]}
          >
            {isSigningIn ? "Signing in..." : "Continue with Google"}
          </Text>
        </Pressable>

        {errorMessage ? (
          <Text style={[styles.errorText, { color: "#ef4444" }]}>
            {errorMessage}
          </Text>
        ) : null}

        <Text style={[styles.terms, { color: colors.icon }]}>
          By continuing, you agree to our Terms and Privacy Policy.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 32,
  },
  logoWrap: {
    width: 116,
    height: 116,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 24,
    marginBottom: 28,
  },
  logo: {
    width: 78,
    height: 78,
    borderRadius: 14,
  },
  title: {
    fontSize: 38,
    lineHeight: 44,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    maxWidth: 310,
    marginTop: 12,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  actions: {
    gap: 18,
  },
  googleButton: {
    minHeight: 56,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    paddingHorizontal: 18,
  },
  googleIconWrap: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#ffffff",
    marginRight: 12,
  },
  googleIcon: {
    width: 20,
    height: 20,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  terms: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
});
