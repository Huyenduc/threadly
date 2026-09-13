import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="index"
        options={{ presentation: "modal", gestureEnabled: false }}
      />
      <Stack.Screen
        name="birthday"
        options={{
          presentation: "modal",
          gestureEnabled: false,
        }}
      />
    </Stack>
  );
}
