import type * as MediaLibrary from "expo-media-library";

export type SelectedMedia = {
  id: string;
  uri: string;
  filename: string;
  mediaType: MediaLibrary.MediaType.IMAGE | MediaLibrary.MediaType.VIDEO;
  width: number;
  height: number;
  duration: number | null;
  fileSize?: number;
};

export type MediaPickerModalProps = {
  visible: boolean;
  initialSelection: SelectedMedia[];
  maxSelection?: number;
  onClose: () => void;
  onDone: (media: SelectedMedia[]) => void;
};

export type GalleryItem =
  | { id: "camera"; kind: "camera" }
  | { id: string; kind: "media"; media: SelectedMedia };

export type MediaLibraryItemProps = {
  item: GalleryItem;
  selectedIndex: number;
  onSelect: (media: SelectedMedia) => void;
  onDeselect: (media: SelectedMedia) => void;
  isMaxSelected: boolean;
};
