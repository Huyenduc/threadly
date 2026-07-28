import LottieView from "lottie-react-native";
import { StyleSheet, View, type ViewProps } from "react-native";

const splashAnimations = {
  light: require("@/assets/lotties/splash-light.json"),
  dark: require("@/assets/lotties/splash-dark.json"),
};

type AnimatedSplashScreenProps = {
  colorScheme: "light" | "dark";
  loop: boolean;
  onAnimationFinish: () => void;
  onLayout: ViewProps["onLayout"];
};

export function AnimatedSplashScreen({
  colorScheme,
  loop,
  onAnimationFinish,
  onLayout,
}: AnimatedSplashScreenProps) {
  return (
    <View
      accessibilityLabel="Loading application"
      accessibilityRole="progressbar"
      onLayout={onLayout}
      style={[
        styles.container,
        colorScheme === "dark" ? styles.dark : styles.light,
      ]}
    >
      <LottieView
        autoPlay
        loop={loop}
        onAnimationFinish={(isCancelled) => {
          if (!isCancelled) {
            onAnimationFinish();
          }
        }}
        resizeMode="contain"
        source={splashAnimations[colorScheme]}
        style={styles.animation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  animation: {
    height: 200,
    width: 200,
  },
  light: {
    backgroundColor: "#FFFFFF",
  },
  dark: {
    backgroundColor: "#000000",
  },
});
