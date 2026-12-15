import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Play, Search, Settings, SquareKanban } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar, AvatarSize } from "@/components/Avatar";
import { IconButton } from "@/components/IconButton";
import { Separator } from "@/components/Separator";
import { ThemeBackground } from "@/components/ThemeBackground";
import { ThemedText } from "@/components/ThemedText";
import { usePostsQuery } from "@/hooks/queries/usePostsQuery";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import type { PostResponse } from "@/types/posts";

function PostVideoCard({ url }: { url: string }) {
  const player = useVideoPlayer(url, (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.play();
  });

  return (
    <VideoView
      player={player}
      style={styles.mediaImage}
      contentFit="cover"
      nativeControls
    />
  );
}

export default function MyPageScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data, isLoading, isRefetching, refetch } = usePostsQuery();
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const posts = useMemo(() => {
    const items = data?.items ?? [];
    if (!user?.id) {
      return items;
    }
    return items.filter((post) => post.author.id === user.id);
  }, [data?.items, user?.id]);

  const renderPost = ({ item }: { item: PostResponse }) => {
    const mediaWithUrls = item.media.filter((media) => Boolean(media.url));

    return (
      <View style={styles.postRow}>
        <Avatar
          size={AvatarSize.Small}
          uri={item.author.profile?.avatarUrl ?? user?.profile?.avatarUrl}
        />
        <View style={styles.postBody}>
          <View style={styles.postHeader}>
            <ThemedText style={styles.username}>
              {item.author.username ?? user?.username ?? ""}
            </ThemedText>
            <ThemedText color="textGray" style={styles.timestamp}>
              {new Date(
                item.publishedAt ?? item.createdAt,
              ).toLocaleDateString()}
            </ThemedText>
          </View>

          {item.content ? (
            <ThemedText style={styles.content}>{item.content}</ThemedText>
          ) : null}

          {mediaWithUrls.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mediaList}
            >
              {mediaWithUrls.map((media) => (
                <View
                  key={media.id}
                  style={[
                    styles.mediaCard,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  {media.type === "VIDEO" && media.url ? (
                    playingVideoId === media.id ? (
                      <PostVideoCard url={media.url} />
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setPlayingVideoId(media.id)}
                        style={styles.videoPlaceholder}
                      >
                        <View
                          style={[
                            styles.videoPlayCircle,
                            { backgroundColor: colors.background },
                          ]}
                        >
                          <Play
                            color={colors.icon}
                            fill={colors.icon}
                            size={18}
                          />
                        </View>
                      </Pressable>
                    )
                  ) : (
                    <Image
                      source={{ uri: media.url ?? undefined }}
                      style={styles.mediaImage}
                    />
                  )}
                </View>
              ))}
            </ScrollView>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <ThemeBackground style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <View style={styles.topBar}>
        <IconButton
          onPress={() => {}}
          Icon={SquareKanban}
          color={colors.icon}
          style={styles.kanbanIcon}
        />
        <View style={styles.topBarActions}>
          <IconButton onPress={() => {}} Icon={Search} color={colors.icon} />
          <IconButton
            onPress={() => router.push("/settings")}
            Icon={Settings}
            color={colors.icon}
          />
        </View>
      </View>

      <View style={styles.profileHeader}>
        <View style={styles.profileIdentity}>
          <ThemedText style={styles.profileName}>
            {user?.profile?.name || user?.username || ""}
          </ThemedText>
          {user?.username ? (
            <ThemedText color="textGray" style={styles.profileHandle}>
              @{user.username}
            </ThemedText>
          ) : null}
        </View>
        <Avatar size={AvatarSize.Large} uri={user?.profile?.avatarUrl} />
      </View>

      <Separator />

      <FlashList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        ItemSeparatorComponent={Separator}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.centerState}>
              <ActivityIndicator color={colors.icon} />
            </View>
          ) : (
            <View style={styles.centerState}>
              <ThemedText color="textGray">No posts yet</ThemedText>
            </View>
          )
        }
      />
    </ThemeBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kanbanIcon: {
    transform: [{ rotate: "180deg" }],
  },
  topBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  profileHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  profileIdentity: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
  },
  profileHandle: {
    fontSize: 14,
  },
  postRow: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: "row",
    gap: 12,
  },
  postBody: {
    flex: 1,
    gap: 6,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  username: {
    fontSize: 15,
    fontWeight: "600",
  },
  timestamp: {
    fontSize: 12,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
  },
  mediaList: {
    gap: 8,
    paddingTop: 4,
  },
  mediaCard: {
    width: 140,
    height: 140,
    borderRadius: 12,
    overflow: "hidden",
  },
  mediaImage: {
    width: "100%",
    height: "100%",
  },
  videoPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  videoPlayCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.9,
  },
  centerState: {
    paddingVertical: 48,
    alignItems: "center",
  },
});
