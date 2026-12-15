import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useCallback, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";
import { Button } from "@/components/Button";
import { IconButton } from "@/components/IconButton";
import { Input } from "@/components/Input";
import { Spacer } from "@/components/Spacer";
import { ThemeBackground } from "@/components/ThemeBackground";
import { ThemedText } from "@/components/ThemedText";
import { useUsernameAvailabilityQuery } from "@/hooks/queries/useUsernameAvailabilityQuery";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { useTheme } from "@/hooks/useTheme";
import { getEmailUsername } from "@/utils/getEmailUsername";

const MAX_USERNAME_LENGTH = 20;
const USERNAME_PATTERN = /^(?!.*\.\.)[a-z0-9_][a-z0-9._]{3,28}[a-z0-9_]$/;

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { signOut, user } = useAuth();

  const usernameSchema = z.object({
    username: z
      .string()
      .min(5, { error: t("onboarding.usernameMinLength") })
      .max(MAX_USERNAME_LENGTH, { error: t("onboarding.usernameMaxLength") })
      .regex(USERNAME_PATTERN, {
        error: t("onboarding.usernameInvalidFormat"),
      }),
  });

  const emailUsername = getEmailUsername(user?.email, MAX_USERNAME_LENGTH);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<z.infer<typeof usernameSchema>>({
    resolver: zodResolver(usernameSchema),
    defaultValues: {
      username: emailUsername ?? "",
    },
    mode: "onChange",
  });
  const username = useWatch({ control, name: "username" });

  const debounceValue = useDebounce(username);
  const isDebounced = debounceValue === username;

  const availabilityQuery = useUsernameAvailabilityQuery({
    username: debounceValue,
    enabled: isValid && isDebounced,
  });

  const isAvailable =
    isValid && isDebounced && availabilityQuery.data?.available === true;
  const isChecking = isValid && (!isDebounced || availabilityQuery.isFetching);

  const messageError = useMemo(() => {
    if (availabilityQuery.data?.available === false) {
      return t("onboarding.usernameUnavailable");
    }
    if (!availabilityQuery.isFetching && availabilityQuery.isError) {
      return t("onboarding.saveError");
    }
    return undefined;
  }, [
    availabilityQuery.data,
    availabilityQuery.isFetching,
    availabilityQuery.isError,
    t,
  ]);

  const handleContinue = handleSubmit(
    useCallback(() => {
      Keyboard.dismiss();
      router.push({
        pathname: "/onboarding/birthday",
        params: { username },
      });
    }, [username]),
  );

  return (
    <ThemeBackground
      dismissKeyboardOnPress
      style={[styles.container, { paddingTop: insets.top + 10 }]}
    >
      <IconButton Icon={ArrowLeft} color={colors.icon} onPress={signOut} />
      <View style={styles.content}>
        <View style={styles.heading}>
          <ThemedText type="title">{t("onboarding.title")}</ThemedText>
          <ThemedText style={styles.description}>
            {t("onboarding.description")}
          </ThemedText>
        </View>
        <Controller
          control={control}
          name="username"
          render={({ field: { onBlur, onChange, value }, fieldState }) => (
            <Input
              errorMessage={
                value ? (fieldState.error?.message ?? messageError) : undefined
              }
              isAvailable={isAvailable}
              isChecking={isChecking}
              value={value}
              label={t("onboarding.usernameLabel")}
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder={t("onboarding.usernameLabel")}
              maxLength={MAX_USERNAME_LENGTH}
            />
          )}
        />
      </View>
      <Spacer height={20} />
      <Button
        disabled={!isAvailable}
        size="large"
        style={styles.continueButton}
        title={t("onboarding.continue")}
        onPress={handleContinue}
      />
    </ThemeBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  content: {
    gap: 16,
    paddingVertical: 16,
  },
  heading: {
    gap: 6,
  },
  description: {
    fontSize: 14,
    lineHeight: 18,
  },
  continueButton: {
    borderRadius: 50,
  },
});
