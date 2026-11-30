import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import { ImagePlus, Play, X } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Avatar, AvatarSize } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { IconButton } from "@/components/IconButton";
import { NativeTextInput } from "@/components/Input/NativeTextInput";
import {
  MediaPickerModal,
  type SelectedMedia,
} from "@/components/MediaPicker/MediaPickerModal";
import { ThemeBackground } from "@/components/ThemeBackground";
import { ThemedText } from "@/components/ThemedText";
import { useCreatePostMutation } from "@/hooks/mutations/useCreatePostMutation";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { MediaValidationError } from "@/utils/postMedia";

export default function NewPost() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { mutate: createPost, isPending: isSubmitting } =
    useCreatePostMutation();

  const [value, setValue] = useState("");
  const [isMediaPickerVisible, setIsMediaPickerVisible] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<SelectedMedia[]>([]);

  const canSubmit = value.trim().length > 0 || selectedMedia.length > 0;

  const handleSubmit = useCallback(() => {
    if (isSubmitting) {
      return;
    }

    if (!canSubmit) {
      Alert.alert(t("newPost.title"), t("newPost.emptyPost"));
      return;
    }

    createPost(
      { content: value.trim(), media: selectedMedia },
      {
        onSuccess: () => router.back(),
        onError: (error) => {
          if (error instanceof MediaValidationError) {
            const errorKeyByCode = {
              UNSUPPORTED_FILE_TYPE: "newPost.unsupportedFileType",
              IMAGE_TOO_LARGE: "newPost.imageTooLarge",
              VIDEO_TOO_LARGE: "newPost.videoTooLarge",
              UNREADABLE_FILE: "newPost.postError",
            } as const;
            Alert.alert(t("newPost.title"), t(errorKeyByCode[error.code]));
            return;
          }

          Alert.alert(t("newPost.postError"));
        },
      },
    );
  }, [canSubmit, createPost, isSubmitting, selectedMedia, t, value]);

  const screenOptions = useMemo(
    () => ({
      headerShadowVisible: false,
      gestureEnabled: !isSubmitting,
      title: t("newPost.title"),
      headerLeft: () => (
        <IconButton
          Icon={X}
          color={colors.icon}
          disabled={isSubmitting}
          hitSlop={10}
          accessibilityLabel={t("common.cancel")}
          onPress={router.back}
          style={[styles.headerLeft, isSubmitting && styles.disabledControl]}
        />
      ),
      headerRight: () => (
        <Button
          title={isSubmitting ? t("newPost.posting") : t("newPost.post")}
          variant="text"
          size="small"
          width="hug"
          loading={isSubmitting}
          disabled={!canSubmit}
          onPress={handleSubmit}
          style={styles.headerSubmit}
        />
      ),
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: "bold" as const,
      },
      contentStyle: {
        borderTopWidth: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
      },
    }),
    [canSubmit, colors.border, colors.icon, handleSubmit, isSubmitting, t],
  );

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <ThemeBackground style={styles.screen}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.container}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.composer}>
            <Avatar size={AvatarSize.Medium} uri={user?.profile?.avatarUrl} />
            <View style={styles.editor}>
              <ThemedText style={styles.username}>{user?.username}</ThemedText>
              <View>
                <NativeTextInput
                  preventConsecutiveNewlines
                  placeholder={t("newPost.placeholder")}
                  multiline
                  editable={!isSubmitting}
                  scrollEnabled={false}
                  textAlignVertical="top"
                  value={value}
                  onChangeText={setValue}
                  style={[styles.postInput, { color: colors.text }]}
                  selectionColor={colors.primary}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("newPost.selectImage")}
                  disabled={isSubmitting}
                  onPress={() => setIsMediaPickerVisible(true)}
                  style={({ pressed }) => [
                    styles.imagePickerButton,
                    {
                      borderColor: colors.border,
                      opacity: isSubmitting ? 0.45 : pressed ? 0.6 : 1,
                    },
                  ]}
                >
                  <ImagePlus color={colors.icon} size={20} />
                  <ThemedText style={styles.imagePickerLabel}>
                    {t("newPost.selectImage")}
                  </ThemedText>
                </Pressable>

                {selectedMedia.length > 0 ? (
                  <ScrollView
                    horizontal
                    contentContainerStyle={styles.selectedMediaList}
                    showsHorizontalScrollIndicator={false}
                  >
                    {selectedMedia.map((media) => (
                      <View
                        key={media.id}
                        style={[
                          styles.selectedMediaItem,
                          { backgroundColor: colors.surface },
                        ]}
                      >
                        <Image
                          source={{ uri: media.uri }}
                          contentFit="cover"
                          style={styles.selectedMediaImage}
                        />
                        {media.mediaType === "video" ? (
                          <View
                            style={[
                              styles.selectedVideoIcon,
                              { backgroundColor: colors.background },
                            ]}
                          >
                            <Play
                              color={colors.icon}
                              fill={colors.icon}
                              size={15}
                            />
                          </View>
                        ) : null}
                        <IconButton
                          Icon={X}
                          color={colors.icon}
                          size={14}
                          strokeWidth={3}
                          accessibilityLabel={t("newPost.removeMedia")}
                          disabled={isSubmitting}
                          hitSlop={6}
                          onPress={() =>
                            setSelectedMedia((mediaItems) =>
                              mediaItems.filter((item) => item.id !== media.id),
                            )
                          }
                          style={[
                            styles.removeMediaButton,
                            { backgroundColor: colors.background },
                          ]}
                        />
                      </View>
                    ))}
                  </ScrollView>
                ) : null}
              </View>
            </View>
          </View>
        </ScrollView>
      </ThemeBackground>
      <MediaPickerModal
        initialSelection={selectedMedia}
        onClose={() => setIsMediaPickerVisible(false)}
        onDone={(media) => {
          setSelectedMedia(media);
          setIsMediaPickerVisible(false);
        }}
        visible={isMediaPickerVisible && !isSubmitting}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerLeft: {
    marginRight: 15,
  },
  headerSubmit: {
    marginRight: 4,
  },
  disabledControl: {
    opacity: 0.45,
  },
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    gap: 24,
    padding: 20,
  },
  composer: {
    flexDirection: "row",
    gap: 12,
  },
  editor: {
    flex: 1,
    gap: 6,
  },
  username: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
  },
  postInput: {
    padding: 0,
    fontSize: 14,
    lineHeight: 18,
  },
  imagePickerButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
  },
  imagePickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 18,
  },
  selectedMediaList: {
    gap: 8,
    paddingTop: 10,
    paddingRight: 4,
  },
  selectedMediaItem: {
    width: 112,
    height: 112,
    overflow: "hidden",
    borderRadius: 12,
  },
  selectedMediaImage: {
    width: "100%",
    height: "100%",
  },
  selectedVideoIcon: {
    position: "absolute",
    left: 8,
    bottom: 8,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    opacity: 0.85,
  },
  removeMediaButton: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 25,
    height: 25,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    opacity: 0.85,
  },
});
