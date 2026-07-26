import { StyleSheet, Text, View } from "react-native";

export default function Language() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Language</Text>
      <Text>Select your preferred language...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
});
