import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { createDraftPost, publishPost } from "@/api/posts";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { uploadPostMedia } from "@/utils/mediaUpload";
import {
  buildSelectedMediaPayload,
  createClientRequestId,
} from "@/utils/postMedia";
import { runWithConcurrency } from "@/utils/runWithConcurrency";

const MEDIA_CONCURRENCY = 2;

type CreatePostVariables = {
  content: string;
  media: SelectedMedia[];
};

export function useCreatePostMutation() {
  const queryClient = useQueryClient();
  const lastAttemptRef = useRef<{
    fingerprint: string;
    clientRequestId: string;
  } | null>(null);

  return useMutation({
    mutationFn: async ({ content, media }: CreatePostVariables) => {
      const mediaPayload = media.map(buildSelectedMediaPayload);

      // Retrying the same post reuses its request id so the server returns the existing draft.
      const fingerprint = JSON.stringify({ content, media: mediaPayload });
      const clientRequestId =
        lastAttemptRef.current?.fingerprint === fingerprint
          ? lastAttemptRef.current.clientRequestId
          : createClientRequestId();
      lastAttemptRef.current = { fingerprint, clientRequestId };

      const draft = await createDraftPost({
        clientRequestId,
        content: content || undefined,
        media: mediaPayload,
      });

      const pendingUploads = draft.media
        .filter((postMedia) => postMedia.status !== "READY")
        .map((postMedia) => {
          const selected = media[postMedia.sortOrder];
          if (!selected) {
            throw new Error(`Missing local media at ${postMedia.sortOrder}`);
          }
          return { selected, postMedia };
        });

      await runWithConcurrency(
        pendingUploads,
        MEDIA_CONCURRENCY,
        ({ selected, postMedia }) => uploadPostMedia(selected, postMedia),
      );

      return publishPost(draft.id);
    },
    onSuccess: () => {
      lastAttemptRef.current = null;
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.POSTS.ALL });
    },
  });
}
