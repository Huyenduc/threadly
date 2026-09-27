import { Easing } from "react-native-reanimated";

export const INPUT_ANIMATION_CONFIG = {
  duration: 160,
  easing: Easing.out(Easing.cubic),
};

export const ACTIVE_LABEL_FONT_SIZE = 13;
export const INACTIVE_LABEL_FONT_SIZE = 16;
export const ACTIVE_LABEL_TOP = 7;
export const DEFAULT_INPUT_CONTENT_HEIGHT = 54;
export const LABEL_LINE_HEIGHT = 16;
export const INPUT_LINE_HEIGHT = 20;
export const INPUT_WITH_LABEL_PADDING_TOP = 17;
export const MULTILINE_INPUT_WITH_LABEL_PADDING_TOP = 25;
const ACTIVE_GROUP_OPTICAL_ADJUSTMENT = 0.5;
export const ACTIVE_INPUT_GROUP_HEIGHT =
  INPUT_LINE_HEIGHT +
  INPUT_WITH_LABEL_PADDING_TOP +
  ACTIVE_GROUP_OPTICAL_ADJUSTMENT;
