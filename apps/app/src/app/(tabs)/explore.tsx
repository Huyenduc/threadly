import { AlertCircle, CheckCircle2, Info } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SnackbarDuration, useSnackbar } from "@/components/Snackbar";
import { ThemeBackground } from "@/components/ThemeBackground";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";

export default function TabTwoScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { show } = useSnackbar();

  const buttons = [
    {
      label: "Top (Short 2s)",
      onPress: () =>
        show({
          text: "Đã lưu bài viết thành công!",
          duration: SnackbarDuration.LENGTH_SHORT,
          position: "top",
          icon: ({ color, size }) => <CheckCircle2 color={color} size={size} />,
        }),
    },
    {
      label: "Bottom + Action (Long 5s)",
      onPress: () =>
        show({
          text: "Đã xóa khỏi danh sách yêu thích",
          duration: SnackbarDuration.LENGTH_LONG,
          position: "bottom",
          icon: ({ color, size }) => <Info color={color} size={size} />,
          action: {
            text: "Hoàn tác",
            textColor: "primary",
            onPress: () => {
              show({
                text: "Đã hoàn tác!",
                duration: SnackbarDuration.LENGTH_SHORT,
                position: "bottom",
              });
            },
          },
        }),
    },
    {
      label: "Error + Indefinite (Không tự đóng)",
      onPress: () =>
        show({
          text: "Không có kết nối mạng. Vui lòng thử lại.",
          duration: SnackbarDuration.LENGTH_INDEFINITE,
          position: "top",
          backgroundColor: "error",
          textColor: "onPrimary",
          icon: ({ color, size }) => <AlertCircle color={color} size={size} />,
          action: {
            text: "Đóng",
            textColor: "onPrimary",
          },
        }),
    },
    {
      label: "Text dài (10 dòng)",
      onPress: () =>
        show({
          text: "Đây là một thông báo rất dài để kiểm tra khả năng tự động co giãn chiều cao của Snackbar khi nội dung xuống nhiều dòng liên tiếp.\nDòng 2\nDòng 3\nDòng 4\nDòng 5\nDòng 6\nDòng 6\nDòng 6\nDòng 6\nDòng 6\nDòng 6",
          duration: SnackbarDuration.LENGTH_LONG,
          position: "bottom",
          numberOfLines: 20,
        }),
    },
    {
      label: "Text dài (10 dòng)  + Indefinite (Không tự đóng)",
      onPress: () =>
        show({
          text: "Đây là một thông báo rất dài để kiểm tra khả năng tự động co giãn chiều cao của Snackbar khi nội dung xuống nhiều dòng liên tiếp.\nDòng 2\nDòng 3\nDòng 4\nDòng 5\nDòng 6\nDòng 6\nDòng 6\nDòng 6\nDòng 6\nDòng 6",
          duration: SnackbarDuration.LENGTH_INDEFINITE,
          position: "bottom",
          numberOfLines: 20,
          action: {
            text: "Đóng",
            textColor: "onPrimary",
          },
        }),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ThemeBackground style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="title">{t("activity.screen")}</ThemedText>
          {buttons.map((btn) => (
            <Pressable
              key={btn.label}
              onPress={btn.onPress}
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
            >
              <ThemedText type="defaultSemiBold">{btn.label}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      </ThemeBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
  },
});
