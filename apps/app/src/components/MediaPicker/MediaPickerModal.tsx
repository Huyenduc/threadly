import { FlashList } from "@shopify/flash-list";
import * as MediaLibrary from "expo-media-library";
import { ChevronDown, Settings, X } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/useTheme";
import { ActionSheet } from "../ActionSheet";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { Separator } from "../Separator";
import { MediaLibraryItem } from "./MediaLibraryItem";
import type { GalleryItem, MediaPickerModalProps, SelectedMedia } from "./type";

export type { SelectedMedia } from "./type";

const ASSET_PAGE_SIZE = 60;
const GRID_COLUMNS = 3;
const CAMERA_ITEM: GalleryItem = { id: "camera", kind: "camera" };

type AlbumOption = {
  album: MediaLibrary.Album;
  id: string;
  title: string;
};

async function resolveAssets(
  nativeAssets: MediaLibrary.Asset[],
): Promise<SelectedMedia[]> {
  const assetInfoResults = await Promise.allSettled(
    nativeAssets.map((asset) => asset.getInfo()),
  );

  return assetInfoResults.flatMap((result) => {
    if (result.status === "rejected") {
      return [];
    }

    const asset = result.value;

    if (
      asset.mediaType !== MediaLibrary.MediaType.IMAGE &&
      asset.mediaType !== MediaLibrary.MediaType.VIDEO
    ) {
      return [];
    }

    return [
      {
        id: asset.id,
        uri: asset.uri,
        filename: asset.filename,
        mediaType: asset.mediaType,
        width: asset.width,
        height: asset.height,
        duration: asset.duration,
      },
    ];
  });
}

async function loadAssetPage(offset: number, album: MediaLibrary.Album | null) {
  let query = new MediaLibrary.Query()
    .within(MediaLibrary.AssetField.MEDIA_TYPE, [
      MediaLibrary.MediaType.IMAGE,
      MediaLibrary.MediaType.VIDEO,
    ])
    .orderBy({
      key: MediaLibrary.AssetField.CREATION_TIME,
      ascending: false,
    })
    .offset(offset)
    .limit(ASSET_PAGE_SIZE);

  if (album) {
    query = query.album(album);
  }

  const nativeAssets = await query.exe();

  return {
    assets: await resolveAssets(nativeAssets),
    nextOffset: offset + nativeAssets.length,
    hasMore: nativeAssets.length === ASSET_PAGE_SIZE,
  };
}

async function loadAlbumOptions(): Promise<AlbumOption[]> {
  const albums = await MediaLibrary.Album.getAll();
  const albumResults = await Promise.allSettled(
    albums.map(async (album) => ({
      album,
      id: album.id,
      title: await album.getTitle(),
    })),
  );

  return albumResults
    .flatMap((result) => (result.status === "fulfilled" ? [result.value] : []))
    .sort((first, second) => first.title.localeCompare(second.title));
}

export function MediaPickerModal({
  visible,
  initialSelection,
  maxSelection = 10,
  onClose,
  onDone,
}: MediaPickerModalProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const selectionLimit = Math.max(0, Math.trunc(maxSelection));

  const [assets, setAssets] = useState<SelectedMedia[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<SelectedMedia[]>([]);
  const [permission, setPermission] =
    useState<MediaLibrary.PermissionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isManageMenuVisible, setIsManageMenuVisible] = useState(false);
  const [isAlbumMenuVisible, setIsAlbumMenuVisible] = useState(false);
  const [albumOptions, setAlbumOptions] = useState<AlbumOption[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<AlbumOption | null>(null);
  const loadRequestIdRef = useRef(0);
  const paginationRef = useRef({
    nextOffset: 0,
    hasMore: false,
    isLoading: false,
  });
  const selectedAlbumRef = useRef<MediaLibrary.Album | null>(null);
  const selectedMediaRef = useRef<SelectedMedia[]>([]);
  const shouldRefreshOnActiveRef = useRef(false);
  const selectedIds = useMemo(
    () => selectedMedia.map((media) => media.id),
    [selectedMedia],
  );
  const hasMediaAccess =
    permission?.granted || permission?.accessPrivileges === "limited";
  const permissionDenied = permission !== null && !hasMediaAccess;

  const showEmptyState =
    permissionDenied || hasLoadError || (isLoading && assets.length === 0);

  const mergeAssetPage = useCallback(
    (loadedAssets: SelectedMedia[], replaceAssets: boolean) => {
      const loadedMediaById = new Map(
        loadedAssets.map((asset) => [asset.id, asset]),
      );
      const refreshedSelection = selectedMediaRef.current.map(
        (asset) => loadedMediaById.get(asset.id) ?? asset,
      );
      selectedMediaRef.current = refreshedSelection;
      setSelectedMedia(refreshedSelection);

      if (replaceAssets) {
        const retainedSelection = refreshedSelection.filter(
          (asset) => !loadedMediaById.has(asset.id),
        );
        setAssets([...retainedSelection, ...loadedAssets]);
        return;
      }

      setAssets((currentAssets) => {
        const currentIds = new Set(currentAssets.map((asset) => asset.id));
        const refreshedAssets = currentAssets.map(
          (asset) => loadedMediaById.get(asset.id) ?? asset,
        );
        const newAssets = loadedAssets.filter(
          (asset) => !currentIds.has(asset.id),
        );

        return [...refreshedAssets, ...newAssets];
      });
    },
    [],
  );

  const loadAssets = useCallback(async () => {
    const requestId = ++loadRequestIdRef.current;
    paginationRef.current = {
      nextOffset: 0,
      hasMore: false,
      isLoading: false,
    };
    setIsLoading(true);
    setIsLoadingMore(false);
    setHasLoadError(false);

    try {
      const currentPermission = await MediaLibrary.getPermissionsAsync(false, [
        "photo",
        "video",
      ]);

      const shouldRequestPermission =
        currentPermission.accessPrivileges !== "limited" &&
        !currentPermission.granted &&
        currentPermission.canAskAgain;

      const nextPermission = shouldRequestPermission
        ? await MediaLibrary.requestPermissionsAsync(false, ["photo", "video"])
        : currentPermission;

      if (requestId !== loadRequestIdRef.current) {
        return;
      }

      setPermission(nextPermission);

      const hasAccess =
        nextPermission.granted || nextPermission.accessPrivileges === "limited";

      if (!hasAccess) {
        setAssets(selectedMediaRef.current);
        return;
      }

      const firstPage = await loadAssetPage(0, selectedAlbumRef.current);

      if (requestId !== loadRequestIdRef.current) {
        return;
      }

      paginationRef.current = {
        nextOffset: firstPage.nextOffset,
        hasMore: firstPage.hasMore,
        isLoading: false,
      };
      mergeAssetPage(firstPage.assets, true);
    } catch (error) {
      if (requestId !== loadRequestIdRef.current) {
        return;
      }

      console.error("Failed to load media library", error);
      setHasLoadError(true);
    } finally {
      if (requestId === loadRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [mergeAssetPage]);

  const loadMoreAssets = useCallback(async () => {
    const pagination = paginationRef.current;

    if (!visible || isLoading || pagination.isLoading || !pagination.hasMore) {
      return;
    }

    const requestId = loadRequestIdRef.current;
    pagination.isLoading = true;
    setIsLoadingMore(true);

    try {
      const nextPage = await loadAssetPage(
        pagination.nextOffset,
        selectedAlbumRef.current,
      );

      if (requestId !== loadRequestIdRef.current) {
        return;
      }

      paginationRef.current = {
        nextOffset: nextPage.nextOffset,
        hasMore: nextPage.hasMore,
        isLoading: false,
      };
      mergeAssetPage(nextPage.assets, false);
    } catch (error) {
      if (requestId === loadRequestIdRef.current) {
        console.error("Failed to load more media library assets", error);
      }
    } finally {
      if (requestId === loadRequestIdRef.current) {
        paginationRef.current.isLoading = false;
        setIsLoadingMore(false);
      }
    }
  }, [isLoading, mergeAssetPage, visible]);

  useEffect(() => {
    if (!visible) {
      loadRequestIdRef.current += 1;
      shouldRefreshOnActiveRef.current = false;
      paginationRef.current = {
        nextOffset: 0,
        hasMore: false,
        isLoading: false,
      };
      selectedAlbumRef.current = null;
      setSelectedAlbum(null);
      setAlbumOptions([]);
      setIsAlbumMenuVisible(false);
      setIsManageMenuVisible(false);
      setIsLoading(false);
      setIsLoadingMore(false);
      return;
    }

    const nextSelection = initialSelection.slice(0, selectionLimit);
    selectedMediaRef.current = nextSelection;
    setSelectedMedia(nextSelection);
    setAssets(nextSelection);
    void loadAssets();
  }, [initialSelection, loadAssets, selectionLimit, visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState !== "active" || !shouldRefreshOnActiveRef.current) {
        return;
      }

      shouldRefreshOnActiveRef.current = false;
      void loadAssets();
    });

    return () => subscription.remove();
  }, [loadAssets, visible]);

  useEffect(() => {
    if (!visible || !hasMediaAccess) {
      return;
    }

    let isCancelled = false;

    void loadAlbumOptions()
      .then((nextAlbumOptions) => {
        if (!isCancelled) {
          setAlbumOptions(nextAlbumOptions);
        }
      })
      .catch((error) => {
        console.error("Failed to load media albums", error);
      });

    return () => {
      isCancelled = true;
    };
  }, [hasMediaAccess, visible]);

  const galleryItems = useMemo<GalleryItem[]>(
    () => [
      CAMERA_ITEM,
      ...assets.map((media) => ({
        id: media.id,
        kind: "media" as const,
        media,
      })),
    ],
    [assets],
  );

  const selectMedia = useCallback(
    (media: SelectedMedia) => {
      const currentSelection = selectedMediaRef.current;

      if (currentSelection.some((asset) => asset.id === media.id)) {
        return;
      }

      if (currentSelection.length >= selectionLimit) {
        Alert.alert(
          t("newPost.selectionLimitTitle"),
          t("newPost.selectionLimitMessage", { count: selectionLimit }),
        );
        return;
      }

      const nextSelection = [...currentSelection, media];
      selectedMediaRef.current = nextSelection;
      setSelectedMedia(nextSelection);
      setAssets((currentAssets) => {
        if (currentAssets.some((asset) => asset.id === media.id)) {
          return currentAssets;
        }

        return [media, ...currentAssets];
      });
    },
    [selectionLimit, t],
  );

  const deselectMedia = useCallback((media: SelectedMedia) => {
    const nextSelection = selectedMediaRef.current.filter(
      (asset) => asset.id !== media.id,
    );
    selectedMediaRef.current = nextSelection;
    setSelectedMedia(nextSelection);
  }, []);

  const manageLimitedAccess = useCallback(async () => {
    setIsManageMenuVisible(false);

    try {
      await MediaLibrary.presentPermissionsPicker(["photo", "video"]);
      await loadAssets();
    } catch (error) {
      console.error("Failed to update media permissions", error);
      setHasLoadError(true);
    }
  }, [loadAssets]);

  const openAppSettings = useCallback(() => {
    setIsManageMenuVisible(false);
    shouldRefreshOnActiveRef.current = true;
    void Linking.openSettings().catch((error) => {
      shouldRefreshOnActiveRef.current = false;
      console.error("Failed to open app settings", error);
    });
  }, []);

  const closeManageMenu = useCallback(() => {
    setIsManageMenuVisible(false);
  }, []);

  const closeAlbumMenu = useCallback(() => {
    setIsAlbumMenuVisible(false);
  }, []);

  const selectAlbum = useCallback(
    (nextAlbum: AlbumOption | null) => {
      selectedAlbumRef.current = nextAlbum?.album ?? null;
      setSelectedAlbum(nextAlbum);
      setAssets([]);
      setIsAlbumMenuVisible(false);
      void loadAssets();
    },
    [loadAssets],
  );

  const handleModalRequestClose = useCallback(() => {
    if (isAlbumMenuVisible) {
      closeAlbumMenu();
      return;
    }

    if (isManageMenuVisible) {
      closeManageMenu();
      return;
    }

    onClose();
  }, [
    closeAlbumMenu,
    closeManageMenu,
    isAlbumMenuVisible,
    isManageMenuVisible,
    onClose,
  ]);

  const handleDone = useCallback(() => {
    onDone(selectedMedia);
  }, [onDone, selectedMedia]);

  const manageMenuActions = useMemo(
    () => [
      {
        id: "selectMore",
        label: t("newPost.selectMorePhotos"),
        onPress: manageLimitedAccess,
      },
      {
        id: "changeSettings",
        label: t("newPost.changeMediaSettings"),
        onPress: openAppSettings,
      },
    ],
    [manageLimitedAccess, openAppSettings, t],
  );
  const albumMenuActions = useMemo(
    () => [
      {
        id: "recents",
        label: t("newPost.recents"),
        onPress: () => selectAlbum(null),
      },
      ...albumOptions.map((albumOption) => ({
        id: albumOption.id,
        label: albumOption.title,
        onPress: () => selectAlbum(albumOption),
      })),
    ],
    [albumOptions, selectAlbum, t],
  );
  const selectedAlbumTitle = selectedAlbum?.title ?? t("newPost.recents");

  const renderItem = useCallback(
    ({ item }: { item: GalleryItem }) => (
      <MediaLibraryItem
        item={item}
        selectedIndex={
          item.kind === "media" ? selectedIds.indexOf(item.media.id) : -1
        }
        onSelect={selectMedia}
        onDeselect={deselectMedia}
      />
    ),
    [deselectMedia, selectMedia, selectedIds],
  );

  return (
    <Modal
      animationType="slide"
      onRequestClose={handleModalRequestClose}
      presentationStyle="fullScreen"
      statusBarTranslucent
      visible={visible}
    >
      <GestureHandlerRootView style={styles.screen}>
        <SafeAreaView
          edges={["top", "bottom"]}
          style={[styles.screen, { backgroundColor: colors.background }]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <IconButton
              Icon={X}
              color={colors.icon}
              size={28}
              accessibilityLabel={t("common.cancel")}
              onPress={onClose}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={selectedAlbumTitle}
              onPress={() => setIsAlbumMenuVisible(true)}
              style={({ pressed }) => [
                styles.albumSelector,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[styles.title, { color: colors.text }]}
              >
                {selectedAlbumTitle}
              </Text>
              <ChevronDown color={colors.icon} size={18} />
            </Pressable>

            <Button
              title={t("newPost.galleryDone")}
              variant="text"
              disabled={selectedMedia.length === 0}
              onPress={handleDone}
            />
          </View>

          {permission?.accessPrivileges === "limited" && (
            <View
              style={[
                styles.permissionBanner,
                {
                  backgroundColor: colors.surface,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.permissionText, { color: colors.textGray }]}>
                {t("newPost.limitedMediaAccess")}
              </Text>
              <Button
                title={t("newPost.manageMediaAccess")}
                variant="text"
                onPress={() => setIsManageMenuVisible(true)}
              />
            </View>
          )}

          <Separator />

          <FlashList
            style={styles.list}
            data={showEmptyState ? [] : galleryItems}
            extraData={selectedIds}
            ItemSeparatorComponent={Separator}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.centerContent}>
                {permissionDenied ? (
                  <View style={styles.emptyStateContent}>
                    <View style={styles.permissionDetails}>
                      <Settings color={colors.icon} size={34} />
                      <Text style={[styles.emptyTitle, { color: colors.text }]}>
                        {t("newPost.photoPermissionTitle")}
                      </Text>
                      <Text
                        style={[
                          styles.emptyMessage,
                          { color: colors.textGray },
                        ]}
                      >
                        {t("newPost.photoPermissionMessage")}
                      </Text>
                    </View>

                    <Button
                      title={t("newPost.openSettings")}
                      onPress={openAppSettings}
                      width="hug"
                    />
                  </View>
                ) : hasLoadError ? (
                  <View style={styles.emptyStateContent}>
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                      {t("newPost.mediaLoadError")}
                    </Text>
                    <Button
                      title={t("newPost.tryAgain")}
                      onPress={() => void loadAssets()}
                      width="hug"
                    />
                  </View>
                ) : (
                  <ActivityIndicator color={colors.icon} size="large" />
                )}
              </View>
            }
            ListFooterComponent={
              isLoadingMore ? (
                <ActivityIndicator
                  color={colors.icon}
                  style={styles.loadingMore}
                />
              ) : null
            }
            numColumns={GRID_COLUMNS}
            onEndReached={() => void loadMoreAssets()}
            onEndReachedThreshold={0.5}
            renderItem={renderItem}
            contentContainerStyle={styles.grid}
            ListEmptyComponentStyle={styles.emptyList}
            showsVerticalScrollIndicator={false}
          />

          <ActionSheet
            visible={isManageMenuVisible}
            onClose={closeManageMenu}
            actions={manageMenuActions}
          />
          <ActionSheet
            visible={isAlbumMenuVisible}
            onClose={closeAlbumMenu}
            actions={albumMenuActions}
          />
        </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 58,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  albumSelector: {
    position: "absolute",
    left: 70,
    maxWidth: "55%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  title: {
    flexShrink: 1,
    fontSize: 20,
    fontWeight: "700",
  },
  permissionBanner: {
    minHeight: 62,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  permissionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  grid: {
    paddingBottom: 20,
  },
  list: {
    flex: 1,
  },
  emptyList: {
    flexGrow: 1,
  },
  loadingMore: {
    marginVertical: 20,
  },
  centerContent: {
    flex: 1,
    paddingHorizontal: 28,
    paddingVertical: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateContent: {
    alignItems: "center",
    gap: 20,
  },
  permissionDetails: {
    alignItems: "center",
    gap: 4,
  },
  emptyTitle: {
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700",
  },
  emptyMessage: {
    maxWidth: 320,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
  },
});
