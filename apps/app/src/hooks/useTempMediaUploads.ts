import { useCallback, useEffect, useRef, useState } from "react";
import { deleteTempMedia, deleteTempMediaBatch } from "@/api/posts";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import { uploadSelectedMedia } from "@/utils/mediaUpload";
import { runWithConcurrency } from "@/utils/runWithConcurrency";

const MEDIA_CONCURRENCY = 2;

export type TempMediaItem = SelectedMedia & {
  status: "uploading" | "ready" | "error";
  mediaId?: string;
  error?: unknown;
};

type UploadEntry = {
  controller: AbortController;
  mediaId?: string;
  promise: Promise<string>;
};

export function useTempMediaUploads() {
  const [selectedMedia, setSelectedMedia] = useState<TempMediaItem[]>([]);

  const entriesRef = useRef<Map<string, UploadEntry>>(new Map());
  const itemsRef = useRef<TempMediaItem[]>([]);
  const hasPostedRef = useRef(false);

  const setItems = useCallback(
    (updater: (prev: TempMediaItem[]) => TempMediaItem[]) => {
      const next = updater(itemsRef.current);
      itemsRef.current = next;
      setSelectedMedia(next);
    },
    [],
  );

  const updateItemState = useCallback(
    (
      localId: string,
      nextState: Pick<TempMediaItem, "status" | "mediaId" | "error">,
    ) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === localId
            ? {
                ...item,
                status: nextState.status,
                mediaId: nextState.mediaId,
                error: nextState.error,
              }
            : item,
        ),
      );
    },
    [setItems],
  );

  const cleanupEntries = useCallback((localIds: string[]) => {
    const mediaIds: string[] = [];

    for (const localId of localIds) {
      const entry = entriesRef.current.get(localId);
      if (!entry) {
        continue;
      }

      entry.controller.abort();
      entriesRef.current.delete(localId);

      const mediaId =
        entry.mediaId ??
        itemsRef.current.find((item) => item.id === localId)?.mediaId;
      if (mediaId) {
        mediaIds.push(mediaId);
      }
    }

    if (mediaIds.length > 0) {
      void deleteTempMediaBatch(mediaIds).catch(() => undefined);
    }
  }, []);

  const startSingleUpload = useCallback(
    (media: SelectedMedia): Promise<string> => {
      const controller = new AbortController();
      updateItemState(media.id, { status: "uploading" });

      const promise = uploadSelectedMedia(media, {
        signal: controller.signal,
        onInitiated: (mediaId) => {
          const entry = entriesRef.current.get(media.id);
          if (entry && entry.controller === controller) {
            entry.mediaId = mediaId;
          }

          if (controller.signal.aborted) {
            void deleteTempMedia(mediaId).catch(() => undefined);
          }
        },
      })
        .then((mediaId) => {
          const currentEntry = entriesRef.current.get(media.id);
          if (
            !controller.signal.aborted &&
            currentEntry?.controller === controller
          ) {
            updateItemState(media.id, { status: "ready", mediaId });
          }
          return mediaId;
        })
        .catch((error) => {
          const currentEntry = entriesRef.current.get(media.id);
          if (
            !controller.signal.aborted &&
            currentEntry?.controller === controller
          ) {
            updateItemState(media.id, { status: "error", error });
          }
          throw error;
        });

      entriesRef.current.set(media.id, { controller, promise });
      return promise;
    },
    [updateItemState],
  );

  const syncSelectedMedia = useCallback(
    (nextMedia: SelectedMedia[]) => {
      const nextIds = new Set(nextMedia.map((item) => item.id));

      const removedIds = Array.from(entriesRef.current.keys()).filter(
        (existingId) => !nextIds.has(existingId),
      );
      if (removedIds.length > 0) {
        cleanupEntries(removedIds);
      }

      const existingById = new Map(
        itemsRef.current.map((item) => [item.id, item]),
      );

      setItems(() =>
        nextMedia.map(
          (media) =>
            existingById.get(media.id) ?? {
              ...media,
              status: "uploading",
            },
        ),
      );

      const itemsToUpload = nextMedia.filter(
        (item) => !entriesRef.current.has(item.id),
      );

      if (itemsToUpload.length > 0) {
        void runWithConcurrency(itemsToUpload, MEDIA_CONCURRENCY, (item) =>
          startSingleUpload(item).catch(() => undefined),
        );
      }
    },
    [cleanupEntries, setItems, startSingleUpload],
  );

  const retryUpload = useCallback(
    (media: SelectedMedia) => {
      const existing = entriesRef.current.get(media.id);
      existing?.controller.abort();
      entriesRef.current.delete(media.id);
      void startSingleUpload(media).catch((error) =>
        console.error("Retry upload failed for media:", media.id, error),
      );
    },
    [startSingleUpload],
  );

  const removeMedia = useCallback(
    (localId: string) => {
      cleanupEntries([localId]);
      setItems((prev) => prev.filter((item) => item.id !== localId));
    },
    [cleanupEntries, setItems],
  );

  const waitForUploads = useCallback(async (): Promise<string[]> => {
    const mediaIds: string[] = [];

    for (const media of itemsRef.current) {
      if (media.status === "ready" && media.mediaId) {
        mediaIds.push(media.mediaId);
        continue;
      }

      const entry = entriesRef.current.get(media.id);
      if (entry && media.status !== "error") {
        mediaIds.push(await entry.promise);
        continue;
      }

      mediaIds.push(await startSingleUpload(media));
    }

    return mediaIds;
  }, [startSingleUpload]);

  const markPosted = useCallback(() => {
    hasPostedRef.current = true;
  }, []);

  useEffect(() => {
    return () => {
      if (hasPostedRef.current) {
        return;
      }

      cleanupEntries(Array.from(entriesRef.current.keys()));
    };
  }, [cleanupEntries]);

  return {
    selectedMedia,
    syncSelectedMedia,
    retryUpload,
    removeMedia,
    waitForUploads,
    markPosted,
  };
}
