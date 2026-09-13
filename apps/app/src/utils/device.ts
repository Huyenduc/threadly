import { Dimensions, Platform } from "react-native";

const Screen = Dimensions.get("window");
const ScreenWidth = Screen.width;
const ScreenHeight = Screen.height;
const isIOS = Platform.OS === "ios";
const isAndroid = Platform.OS === "android";

export { isAndroid, isIOS, Screen, ScreenHeight, ScreenWidth };
