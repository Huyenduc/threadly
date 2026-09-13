import { useRouter } from "expo-router";
import { Search, Settings, SquareKanban } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@/components/IconButton";
import { ThemeBackground } from "@/components/ThemeBackground";
import { useTheme } from "@/hooks/useTheme";

export default function MyPageScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ThemeBackground style={[styles.screen, { paddingTop: insets.top + 24 }]}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <IconButton
          onPress={() => {}}
          Icon={SquareKanban}
          color={colors.icon}
          style={{
            transform: [{ rotate: "180deg" }],
          }}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <IconButton onPress={() => {}} Icon={Search} color={colors.icon} />
          <IconButton
            onPress={() => router.push("/settings")}
            Icon={Settings}
            color={colors.icon}
          />
        </View>
      </View>
    </ThemeBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
  },
});
