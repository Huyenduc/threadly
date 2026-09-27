import * as ImagePicker from "expo-image-picker";
import { MediaType } from "expo-media-library";
import { Camera, Play } from "lucide-react-native";
import { memo, type PropsWithChildren, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { formatDuration } from "@/utils/formatDuration";
import type { MediaLibraryItemProps, SelectedMedia } from "./type";

const GRID_GAP = 2;
const GRID_COLUMNS = 3;

type MediaLibraryItemContainerProps = PropsWithChildren<
  Pick<
    PressableProps,
    "accessibilityLabel" | "accessibilityState" | "onPress"
  > & {
    pressedOpacity?: number;
    style?: StyleProp<ViewStyle>;
  }
>;

const MediaLibraryItemComponent = (props: MediaLibraryItemProps) => {
  const { item, selectedIndex, onSelect, onDeselect } = props;

  const { colors } = useTheme();
  const { t } = useTranslation();

  const openCamera = useCallback(async () => {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();

    if (!cameraPermission.granted) {
      Alert.alert(
        t("newPost.cameraPermissionTitle"),
        t("newPost.cameraPermissionMessage"),
        [
          {
            text: t("common.cancel"),
            style: "cancel",
          },
          {
            text: t("common.openSettings"),
            onPress: () => Linking.openSettings(),
          },
        ],
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.9,
    });

    if (result.canceled) {
      return;
    }

    const capturedAsset = result.assets[0];
    const capturedMedia: SelectedMedia = {
      id: capturedAsset.assetId ?? capturedAsset.uri,
      uri: capturedAsset.uri,
      filename: capturedAsset.fileName ?? `camera-${Date.now()}.jpg`,
      mediaType: MediaType.IMAGE,
      width: capturedAsset.width,
      height: capturedAsset.height,
      duration: null,
    };

    onSelect(capturedMedia);
  }, [onSelect, t]);

  const toggleMedia = useCallback(() => {
    if (item.kind !== "media") {
      return;
    }

    if (selectedIndex >= 0) {
      onDeselect(item.media);
      return;
    }

    onSelect(item.media);
  }, [item, onDeselect, onSelect, selectedIndex]);

  if (item.kind === "camera") {
    return (
      <MediaLibraryItemContainer
        accessibilityLabel={t("newPost.openCamera")}
        onPress={openCamera}
        pressedOpacity={0.65}
        style={[styles.cameraTile, { backgroundColor: colors.surface }]}
      >
        <Camera color={colors.icon} size={30} strokeWidth={2.2} />
      </MediaLibraryItemContainer>
    );
  }

  const isSelected = selectedIndex >= 0;
  const duration = formatDuration(item.media.duration);

  return (
    <MediaLibraryItemContainer
      accessibilityLabel={item.media.filename}
      accessibilityState={{ selected: isSelected }}
      onPress={toggleMedia}
    >
      {/* Use MediaStore/PhotoKit's native thumbnail so it matches the device gallery. */}
      <Image
        source={{ uri: item.media.id }}
        resizeMode="cover"
        style={styles.thumbnail}
      />

      {item.media.mediaType === "video" && (
        <View style={styles.videoBadge}>
          <Play color="#FFFFFF" fill="#FFFFFF" size={13} />
          {duration ? <Text style={styles.duration}>{duration}</Text> : null}
        </View>
      )}

      <View
        style={[
          styles.selectionBadge,
          {
            backgroundColor: isSelected ? colors.primary : "#00000055",
            borderColor: isSelected ? colors.primary : "#FFFFFF",
          },
        ]}
      >
        {isSelected && (
          <Text style={[styles.selectionIndex, { color: colors.onPrimary }]}>
            {selectedIndex + 1}
          </Text>
        )}
      </View>
    </MediaLibraryItemContainer>
  );
};

export const MediaLibraryItem = memo(
  MediaLibraryItemComponent,
  (previousProps, nextProps) => {
    if (
      previousProps.selectedIndex !== nextProps.selectedIndex ||
      previousProps.onSelect !== nextProps.onSelect ||
      previousProps.onDeselect !== nextProps.onDeselect ||
      previousProps.item.kind !== nextProps.item.kind
    ) {
      return false;
    }

    if (
      previousProps.item.kind === "camera" ||
      nextProps.item.kind === "camera"
    ) {
      return true;
    }

    return previousProps.item.media === nextProps.item.media;
  },
);

const styles = StyleSheet.create({
  itemContainer: {
    position: "relative",
  },
  cameraTile: {
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  selectionBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 25,
    height: 25,
    borderWidth: 1.5,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  selectionIndex: {
    fontSize: 12,
    fontWeight: "800",
  },
  videoBadge: {
    position: "absolute",
    left: 7,
    bottom: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: "#00000088",
  },
  duration: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
});

const MediaLibraryItemContainer = ({
  accessibilityLabel,
  accessibilityState,
  children,
  onPress,
  pressedOpacity = 1,
  style,
}: MediaLibraryItemContainerProps) => {
  const { width } = useWindowDimensions();
  const itemSize = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      onPress={onPress}
      style={({ pressed }) => [
        styles.itemContainer,
        { width: itemSize, height: itemSize },
        style,
        { opacity: pressed ? pressedOpacity : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
};
