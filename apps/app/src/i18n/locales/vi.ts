import type { TranslationSchema } from "./en";

const vi = {
  common: {
    appName: "Threadly",
    loadingApplication: "Đang tải ứng dụng",
    ok: "Đồng ý",
    cancel: "Hủy",
    save: "Lưu",
    openSettings: "Mở cài đặt",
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

  onboarding: {
    back: "Quay lại đăng nhập",
    title: "Tạo tên người dùng",
    description:
      "Thêm tên người dùng hoặc sử dụng gợi ý của chúng tôi. Bạn có thể đổi tên này sau.",
    usernameLabel: "Tên người dùng",
    usernameMinLength: "Tên người dùng phải có ít nhất 5 ký tự.",
    usernameMaxLength: "Tên người dùng không được vượt quá 15 ký tự.",
    usernameInvalidFormat:
      "Chỉ dùng chữ thường, chữ số, dấu chấm hoặc gạch dưới. Dấu chấm không được ở đầu, cuối hoặc đứng liên tiếp.",
    usernameRules:
      "Dùng 5-30 chữ cái, chữ số, dấu chấm hoặc gạch dưới. Dấu chấm không được ở đầu, cuối hoặc đứng liên tiếp.",
    usernameTaken: "Tên người dùng này đã được sử dụng.",
    saveError: "Không thể lưu tên người dùng. Vui lòng thử lại.",
    continue: "Tiếp",
  },

  birthday: {
    title: "Ngày sinh của bạn là khi nào?",
    description:
      "Hãy sử dụng ngày sinh của chính bạn, ngay cả khi tài khoản này dành cho doanh nghiệp, thú cưng hay gì đó khác. Thông tin này sẽ không hiển thị với bất kỳ ai trừ khi bạn chọn chia sẻ.",
    dateLabel: "Ngày sinh",
    dateLabelWithAge: "Ngày sinh ({{age}} tuổi)",
    saveError: "Không thể lưu thông tin. Vui lòng thử lại.",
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
    placeholder: "Bạn đang nghĩ gì?",
    post: "Đăng",
    posting: "Đang đăng...",
    emptyPost: "Thêm nội dung hoặc chọn media trước khi đăng.",
    postError: "Không thể tạo bài viết. Vui lòng thử lại.",
    unsupportedFileType:
      "Định dạng file không hỗ trợ. Chỉ hỗ trợ JPG, PNG, WEBP, MP4 và MOV.",
    imageTooLarge: "Mỗi ảnh phải có dung lượng tối đa 10 MB.",
    videoTooLarge: "Mỗi video phải có dung lượng tối đa 200 MB.",
    selectImage: "Chọn ảnh hoặc video",
    photoPermissionTitle: "Cần quyền truy cập thư viện",
    photoPermissionMessage: "Hãy cho phép truy cập để chọn ảnh hoặc video.",
    galleryTitle: "Thư viện",
    recents: "Gần đây",
    galleryDone: "Xong",
    limitedMediaAccess:
      "Threadly chỉ có thể xem những ảnh và video bạn đã chọn.",
    manageMediaAccess: "Quản lý",
    selectMorePhotos: "Chọn thêm ảnh",
    changeMediaSettings: "Thay đổi cài đặt",
    openCamera: "Mở camera",
    cameraPermissionTitle: "Cần quyền truy cập camera",
    cameraPermissionMessage:
      "Vui lòng cho phép truy cập camera trong Cài đặt để chụp ảnh.",
    openSettings: "Mở cài đặt",
    mediaLoadError: "Không thể tải ảnh và video của bạn.",
    tryAgain: "Thử lại",
    noMedia: "Không tìm thấy ảnh hoặc video.",
    removeMedia: "Xóa nội dung",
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
    feeds: "Bảng feed",
    yourAlgo: "Thuật toán của bạn",
    forYou: "Dành cho bạn",
    following: "Đang theo dõi",
    disappearingPosts: "Bài viết tự hủy",
    liked: "Đã thích",
    saved: "Đã lưu",
  },

  notFound: {
    title: "Rất tiếc!",
    message: "Màn hình này không tồn tại.",
    goHome: "Về màn hình chính!",
  },
} as const satisfies TranslationSchema;

export default vi;
