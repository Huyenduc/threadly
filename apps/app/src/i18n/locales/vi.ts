import type { TranslationSchema } from "./en";

const vi = {
  common: {
    appName: "Threadly",
    loadingApplication: "Đang tải ứng dụng",
    ok: "Đồng ý",
    cancel: "Hủy",
  },

  auth: {
    sessionError: "Không thể kết nối tài khoản với máy chủ. Vui lòng thử lại.",
    login: "Đăng nhập",
    logout: "Đăng xuất",
    loggingOut: "Đang đăng xuất...",
    subtitle:
      "Đăng nhập để tiếp tục các cuộc trò chuyện, bài viết và hồ sơ của bạn.",
    signInError: "Không thể đăng nhập bằng Google. Vui lòng thử lại.",
    signingIn: "Đang đăng nhập...",
    continueWithGoogle: "Tiếp tục với Google",
    terms:
      "Bằng việc tiếp tục, bạn đồng ý với Điều khoản và Chính sách quyền riêng tư của chúng tôi.",
  },

  home: {
    title: "Trang chủ",
    welcome: "Chào mừng",
    item: "Mục {{number}}",
    scrollHint: "Cuộn xuống để ẩn thanh tab, cuộn lên để hiển thị lại",
  },

  search: {
    title: "Tìm kiếm",
    screen: "Màn hình tìm kiếm",
  },

  newPost: {
    title: "Bài viết mới",
    prompt: "Tạo một bài viết mới...",
  },

  activity: {
    title: "Hoạt động",
    screen: "Màn hình hoạt động",
  },

  profile: {
    title: "Trang cá nhân",
  },

  language: {
    title: "Ngôn ngữ",
  },

  notifications: {
    title: "Thông báo",
    description: "Cài đặt thông báo",
  },

  settings: {
    title: "Cài đặt",
    language: "Ngôn ngữ",
    notifications: "Thông báo",
  },

  drawer: {
    overview: "Tổng quan",
    user: "Người dùng",
  },

  notFound: {
    title: "Rất tiếc!",
    message: "Màn hình này không tồn tại.",
    goHome: "Về màn hình chính!",
  },
} as const satisfies TranslationSchema;

export default vi;
