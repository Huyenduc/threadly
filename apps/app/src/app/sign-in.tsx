import { Image } from "expo-image";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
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

        <ThemedText style={styles.title}>{t("common.appName")}</ThemedText>
        <ThemedText color="textGray" style={styles.subtitle}>
          {t("auth.subtitle")}
        </ThemedText>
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
          <ThemedText color="onPrimary" style={styles.googleButtonText}>
            {isBusy ? t("auth.signingIn") : t("auth.continueWithGoogle")}
          </ThemedText>
        </Pressable>

        {hasSignInError ? (
          <ThemedText color="error" style={styles.errorText}>
            {t("auth.signInError")}
          </ThemedText>
        ) : sessionError ? (
          <ThemedText color="error" style={styles.errorText}>
            {t("auth.sessionError")}
          </ThemedText>
        ) : null}

        <ThemedText color="textGray" style={styles.terms}>
          {t("auth.terms")}
        </ThemedText>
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
