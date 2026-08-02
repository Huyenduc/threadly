import { Colors } from "@/constants/Colors";
import { useAuth } from "@/hooks/useAuth";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MyPageScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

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
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <View style={[styles.section, { borderColor: colors.border }]}>
        <Pressable
          accessibilityLabel="Log out"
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
            {isSigningOut ? "Logging out..." : "Log out"}
          </Text>
          {isSigningOut ? (
            <ActivityIndicator color="#ef4444" size="small" />
          ) : null}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    marginBottom: 24,
    paddingTop: 16,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
  },
  section: {
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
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
