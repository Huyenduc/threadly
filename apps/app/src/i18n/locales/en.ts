const en = {
  common: {
    appName: "Threadly",
    loadingApplication: "Loading application",
    ok: "OK",
    cancel: "Cancel",
    save: "Save",
    openSettings: "Open settings",
  },

  auth: {
    sessionError:
      "Could not connect your account to the server. Please try again.",
    login: "Login",
    logout: "Logout",
    loggingOut: "Logging out...",
    subtitle: "Sign in to continue your conversations, posts, and profile.",
    signInError: "Could not sign in with Google. Please try again.",
    signingIn: "Signing in...",
    continueWithGoogle: "Continue with Google",
    terms: "By continuing, you agree to our Terms and Privacy Policy.",
  },

  onboarding: {
    back: "Back to sign in",
    title: "Create a username",
    description:
      "Add a username or use our suggestion. You can change it later.",
    usernameLabel: "Username",
    usernameMinLength: "Username must be at least 5 characters.",
    usernameMaxLength: "Username must be no more than 15 characters.",
    usernameInvalidFormat:
      "Use only lowercase letters, numbers, periods, or underscores. Periods cannot be first, last, or consecutive.",
    usernameRules:
      "Use 5-30 letters, numbers, periods, or underscores. Periods cannot be first, last, or consecutive.",
    usernameTaken: "This username is already taken.",
    saveError: "Could not save your username. Please try again.",
    continue: "Continue",
  },

  birthday: {
    title: "When is your birthday?",
    description:
      "Please use your own birthday, even if this account is for a business, a pet, or something else. This information won't be visible to anyone unless you choose to share it.",
    dateLabel: "Birthday",
    dateLabelWithAge: "Birthday ({{age}} years old)",
    saveError: "Could not save your onboarding information. Please try again.",
  },

  home: {
    title: "Home",
    welcome: "Welcome",
    item: "Item {{number}}",
    scrollHint: "Scroll down to hide the tab bar, scroll up to show it again",
  },

  search: {
    title: "Search",
    screen: "Search Screen",
  },

  newPost: {
    title: "New Post",
    prompt: "Create a new post...",
    placeholder: "What's new?",
    post: "Post",
    posting: "Posting...",
    emptyPost: "Add text or select media before posting.",
    postError: "Couldn't create this post. Please try again.",
    unsupportedFileType:
      "Unsupported file format. Only JPG, PNG, WEBP, MP4, and MOV are supported.",
    imageTooLarge: "Each photo must be 10 MB or smaller.",
    videoTooLarge: "Each video must be 200 MB or smaller.",
    selectImage: "Choose photos or videos",
    photoPermissionTitle: "Media access required",
    photoPermissionMessage: "Allow media access to choose photos or videos.",
    galleryTitle: "Gallery",
    recents: "Recents",
    galleryDone: "Done",
    limitedMediaAccess:
      "Threadly can only see the photos and videos you've selected.",
    manageMediaAccess: "Manage",
    selectMorePhotos: "Select more photos",
    changeMediaSettings: "Change settings",
    openCamera: "Open camera",
    cameraPermissionTitle: "Camera access required",
    cameraPermissionMessage:
      "Please allow camera access in Settings to take photos.",
    openSettings: "Open settings",
    mediaLoadError: "Couldn't load your photos and videos.",
    tryAgain: "Try again",
    noMedia: "No photos or videos found.",
    removeMedia: "Remove media",
  },

  activity: {
    title: "Activity",
    screen: "Activity Screen",
  },

  profile: {
    title: "My Page",
  },

  language: {
    title: "Language",
  },

  notifications: {
    title: "Notifications",
    description: "Notification settings",
  },

  settings: {
    title: "Settings",
    language: "Language",
    notifications: "Notifications",
  },

  drawer: {
    overview: "Overview",
    user: "User",
    feeds: "Feeds",
    yourAlgo: "Your algo",
    forYou: "For you",
    following: "Following",
    disappearingPosts: "Ghost posts",
    liked: "Liked",
    saved: "Saved",
  },

  notFound: {
    title: "Oops!",
    message: "This screen doesn't exist.",
    goHome: "Go to home screen!",
  },
};

export type TranslationSchema = typeof en;

export default en;
