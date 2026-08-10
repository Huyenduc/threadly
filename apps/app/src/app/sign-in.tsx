import { Image } from "expo-image";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

export default function SignInScreen() {
  const { colors, isDark } = useTheme();
  const {
    error: sessionError,
    isLoading: isAuthLoading,
    signInWithGoogle,
  } = useAuth();
  const { t } = useTranslation();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [hasSignInError, setHasSignInError] = useState(false);
  const isBusy = isSigningIn || isAuthLoading;

  const handleGoogleSignIn = async () => {
    if (isBusy) {
      return;
    }

    try {
      setHasSignInError(false);
      setIsSigningIn(true);
      await signInWithGoogle();
    } catch (error) {
      console.error("Google sign-in error:", error);
      setHasSignInError(true);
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

        <Text style={[styles.title, { color: colors.text }]}>
          {t("common.appName")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.icon }]}>
          {t("auth.subtitle")}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={handleGoogleSignIn}
          style={({ pressed }) => [
            styles.googleButton,
            {
              backgroundColor: isDark ? "#ffffff" : "#11181c",
              opacity: pressed || isBusy ? 0.82 : 1,
            },
          ]}
        >
          <View style={styles.googleIconWrap}>
            {isBusy ? (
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
            {isBusy ? t("auth.signingIn") : t("auth.continueWithGoogle")}
          </Text>
        </Pressable>

        {hasSignInError ? (
          <Text style={[styles.errorText, { color: "#ef4444" }]}>
            {t("auth.signInError")}
          </Text>
        ) : sessionError ? (
          <Text style={[styles.errorText, { color: "#ef4444" }]}>
            {t("auth.sessionError")}
          </Text>
        ) : null}

        <Text style={[styles.terms, { color: colors.tabIconDefault }]}>
          {t("auth.terms")}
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
