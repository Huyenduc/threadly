export const QUERY_KEYS = {
  AUTH: {
    CURRENT_USER: ["auth", "current-user"],
    currentUser: (firebaseUid: string | null) => [
      "auth",
      "current-user",
      firebaseUid,
    ],
  },
  USERS: {
    ALL: ["users"],
    usernameAvailability: (username: string) => [
      "users",
      "username-availability",
      username,
    ],
  },
  POSTS: {
    ALL: ["posts"],
  },
  PROFILE: {
    ALL: ["profile"],
  },
} as const;
