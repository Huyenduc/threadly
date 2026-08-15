import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Bell, ChevronRight, Languages } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ThemeBackground } from "@/components/ThemeBackground";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

export default function SettingsScreen() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { signOut } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }

    try {
      setIsSigningOut(true);
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <ThemeBackground style={styles.screen}>
      <View style={[styles.section, { borderColor: colors.border }]}>
        <SettingRow
          color={colors.text}
          icon={<Languages color={colors.icon} size={22} />}
          label={t("settings.language")}
          onPress={() => router.push("/settings/language")}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <SettingRow
          color={colors.text}
          icon={<Bell color={colors.icon} size={22} />}
          label={t("settings.notifications")}
          onPress={() => router.push("/settings/notifications")}
        />
      </View>
      <View style={[styles.section, { borderColor: colors.border }]}>
        <Pressable
          accessibilityLabel={t("auth.logout")}
          accessibilityRole="button"
          disabled={isSigningOut}
          onPress={handleSignOut}
          style={({ pressed }) => [
            styles.logoutButton,
            { opacity: pressed || isSigningOut ? 0.55 : 1 },
          ]}
        >
          <MaterialCommunityIcons color="#ef4444" name="logout" size={24} />
          <Text style={styles.logoutText}>
            {isSigningOut ? t("auth.loggingOut") : t("auth.logout")}
          </Text>
          {isSigningOut ? (
            <ActivityIndicator color="#ef4444" size="small" />
          ) : null}
        </Pressable>
      </View>
    </ThemeBackground>
  );
}

function SettingRow({
  color,
  icon,
  label,
  onPress,
}: {
  color: string;
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={20}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
    >
      {icon}
      <Text style={[styles.label, { color }]}>{label}</Text>
      <ChevronRight color={color} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
  },
  section: {
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
  },
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 50,
  },
  title: {
    marginBottom: 24,
    paddingTop: 16,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
  },

  logoutButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
  },
  logoutText: {
    flex: 1,
    color: "#ef4444",
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
  },
});
