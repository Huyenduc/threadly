import { StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  text?: string;
  paddingHorizontal?: number;
};

export const Separator = ({ text, paddingHorizontal = 0 }: Props) => {
  const { colors } = useTheme();

  if (text) {
    return (
      <View style={[styles.container, { paddingHorizontal }]}>
        <View style={[styles.line, { backgroundColor: colors.border }]} />
        <ThemedText color="textGray" style={styles.separatorText}>
          {text}
        </ThemedText>
        <View style={[styles.line, { backgroundColor: colors.border }]} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.fullLine,
        {
          marginHorizontal: paddingHorizontal,
          backgroundColor: colors.border,
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  line: {
    flex: 1,
    height: 1,
  },
  fullLine: {
    height: 1,
  },
  separatorText: {
    paddingHorizontal: 10,
  },
});
