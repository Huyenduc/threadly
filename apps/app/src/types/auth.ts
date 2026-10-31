export type UserStatus = "ACTIVE" | "DEACTIVATED" | "BANNED";
export type UserRole = "ADMIN" | "USER";
export type Gender = "MALE" | "FEMALE" | "OTHER";

type Timestamps = {
  createdAt: string;
  updatedAt: string;
};

export type UserProfile = Timestamps & {
  id: string;
  userId: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  birthday: string | null;
  gender: Gender | null;
};

export type UserSettings = Timestamps & {
  id: string;
  userId: string;
  allowMentions: boolean;
  allowReplies: boolean;
  pushNotifications: boolean;
  language: string | null;
};

export type User = Timestamps & {
  id: string;
  email: string | null;
  firebaseUid: string;
  username: string | null;
  status: UserStatus;
  role: UserRole;
  deletedAt: string | null;
  profile: UserProfile | null;
  settings: UserSettings | null;
};
