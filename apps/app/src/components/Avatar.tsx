import { Image } from "expo-image";
import { UserRound } from "lucide-react-native";
import { useState } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import { Skeleton } from "@/components/Skeleton";
import { useTheme } from "@/hooks/useTheme";

export enum AvatarSize {
  Small = 32,
  Medium = 40,
  Large = 56,
  ExtraLarge = 80,
}

type AvatarProps = {
  uri?: string | null;
  size?: AvatarSize;
  loading?: boolean;
  online?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const Avatar = ({
  uri,
  size = AvatarSize.Medium,
  loading = false,
  online = false,
  style,
}: AvatarProps) => {
  const { colors } = useTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const indicatorSize = Math.max(Math.round(size * 0.25), 8);
  const shouldShowFallback = !uri || uri === failedUri;

  return (
    <Skeleton
      accessible
      accessibilityRole="image"
      containerStyle={[styles.wrapper, { width: size, height: size }, style]}
      isLoading={loading}
      size={size}
      style={[styles.skeleton, { borderColor: colors.border }]}
    >
      <View style={[styles.wrapper, { width: size, height: size }]}>
        <View
          style={[
            styles.avatar,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: colors.border,
              backgroundColor: colors.surface,
              borderWidth: shouldShowFallback ? 1 : 0,
            },
          ]}
        >
          {shouldShowFallback ? (
            <UserRound
              color={colors.tabIconDefault}
              size={size * 0.48}
              strokeWidth={1.8}
            />
          ) : null}

          {!shouldShowFallback ? (
            <Image
              source={uri}
              style={styles.image}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={160}
              onError={() => setFailedUri(uri)}
            />
          ) : null}
        </View>

        {online ? (
          <View
            style={[
              styles.onlineIndicator,
              {
                width: indicatorSize,
                height: indicatorSize,
                borderRadius: indicatorSize / 2,
                borderColor: colors.background,
              },
            ]}
          />
        ) : null}
      </View>
    </Skeleton>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    borderWidth: 1,
  },
  wrapper: {
    position: "relative",
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  onlineIndicator: {
    position: "absolute",
    right: 0,
    bottom: 0,
    backgroundColor: "#22C55E",
    borderWidth: 2,
  },
});
