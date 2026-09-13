import { memo } from "react";
import { View } from "react-native";

type Props = { height?: number; width?: number };

export const Spacer = memo(({ height, width }: Props) => {
  return (
    <View
      style={{
        height: height,
        width: width,
      }}
    />
  );
});
