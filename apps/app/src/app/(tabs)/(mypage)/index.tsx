import { useRouter } from "expo-router";
import { Search, Settings, SquareKanban } from "lucide-react-native";
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
        <TabBarIcon
          onPress={() => {}}
          Icon={SquareKanban}
          color={colors.icon}
          style={{
            transform: [{ rotate: "180deg" }],
          }}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <TabBarIcon onPress={() => {}} Icon={Search} color={colors.icon} />
          <TabBarIcon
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

const TabBarIcon = ({
  onPress,
  Icon,
  color,
  style,
}: {
  onPress: () => void;
  color: string;
  Icon: React.ComponentType<{ size: number; color: string }>;
  style?: StyleProp<ViewStyle>;
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }, style]}
    >
      <Icon size={24} color={color} />
    </Pressable>
  );
};
