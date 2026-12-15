import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useRef } from "react";
import { createPost } from "@/api/posts";
import { QUERY_KEYS } from "@/constants/queryKeys";

type CreatePostVariables = {
  content: string;
  mediaIds: string[];
};

export function useCreatePostMutation() {
  const queryClient = useQueryClient();
  const lastAttemptRef = useRef<{
    fingerprint: string;
    clientRequestId: string;
  } | null>(null);

  return useMutation({
    mutationFn: async ({ content, mediaIds }: CreatePostVariables) => {
      // Retrying the same post reuses its request id so the server returns the existing post.
      const fingerprint = JSON.stringify({ content, mediaIds });
      const clientRequestId =
        lastAttemptRef.current?.fingerprint === fingerprint
          ? lastAttemptRef.current.clientRequestId
          : Crypto.randomUUID();
      lastAttemptRef.current = { fingerprint, clientRequestId };

      return createPost({
        clientRequestId,
        content: content || undefined,
        mediaIds,
      });
    },
    onSuccess: () => {
      lastAttemptRef.current = null;
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.POSTS.ALL });
    },
  });
}
