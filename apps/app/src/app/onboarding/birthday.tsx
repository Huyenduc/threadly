import dayjs from "dayjs";
import "dayjs/locale/en";
import "dayjs/locale/vi";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import DatePicker from "react-native-date-picker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { IconButton } from "@/components/IconButton";
import { Input } from "@/components/Input";
import { Spacer } from "@/components/Spacer";
import { ThemeBackground } from "@/components/ThemeBackground";
import { useCompleteOnboardingMutation } from "@/hooks/mutations/useCompleteOnboardingMutation";
import { useTheme } from "@/hooks/useTheme";

export default function BirthdayScreen() {
  const [date, setDate] = useState(() => dayjs().toDate());
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const { username } = useLocalSearchParams<{ username: string }>();
  const {
    isError,
    isPending,
    mutate: completeOnboarding,
    reset: resetMutation,
  } = useCompleteOnboardingMutation();
  const insets = useSafeAreaInsets();
  const { i18n, t } = useTranslation();
  const { colors } = useTheme();

  const language = i18n.language.startsWith("vi") ? "vi" : "en";
  const dateLocale = language === "vi" ? "vi-VN" : "en-US";
  const formattedDate = dayjs(date)
    .locale(language)
    .format(language === "vi" ? "D MMMM, YYYY" : "MMMM D, YYYY");
  const age = Math.max(0, dayjs().diff(date, "year"));
  const dateLabel =
    age === 0
      ? t("birthday.dateLabel")
      : t("birthday.dateLabelWithAge", { age });

  const handleSave = useCallback(() => {
    if (!username) {
      return;
    }

    completeOnboarding({
      username,
      birthday: dayjs(date).format("YYYY-MM-DD"),
    });
  }, [completeOnboarding, date, username]);

  return (
    <ThemeBackground
      style={[
        styles.container,
        {
          paddingTop: insets.top + 10,
        },
      ]}
    >
      <IconButton
        Icon={ArrowLeft}
        color={colors.icon}
        onPress={() => {
          router.back();
        }}
      />
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
              },
            ]}
          >
            {t("birthday.title")}
          </Text>
          <Text
            style={[
              styles.description,
              {
                color: colors.text,
              },
            ]}
          >
            {t("birthday.description")}
          </Text>
        </View>

        <Pressable
          accessibilityLabel={dateLabel}
          accessibilityRole="button"
          onPress={() => setIsDatePickerOpen(true)}
        >
          <View pointerEvents="none">
            <Input
              accessible={false}
              errorMessage={isError ? t("birthday.saveError") : undefined}
              hideRightIcon
              value={formattedDate}
              label={dateLabel}
              onChangeText={() => {}}
              placeholder={dateLabel}
            />
          </View>
        </Pressable>
      </View>
      <Spacer height={20} />
      <Button
        disabled={!username}
        loading={isPending}
        size="large"
        style={styles.continueButton}
        title={t("common.save")}
        onPress={handleSave}
      />

      <DatePicker
        date={date}
        locale={dateLocale}
        open={isDatePickerOpen}
        onCancel={() => setIsDatePickerOpen(false)}
        onConfirm={(selectedDate) => {
          setIsDatePickerOpen(false);
          setDate(selectedDate);
          resetMutation();
        }}
        mode="date"
        modal
        maximumDate={dayjs().toDate()}
        cancelText={t("common.cancel")}
        confirmText={t("common.ok")}
        title={t("birthday.title")}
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  description: {
    fontSize: 14,
    lineHeight: 18,
  },
  continueButton: {
    borderRadius: 50,
  },
});
