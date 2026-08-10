import { getAuth } from "@react-native-firebase/auth";
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  hasRetriedFirebaseToken?: boolean;
};

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use(async (config) => {
  const user = getAuth().currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableRequestConfig | undefined;
    const user = getAuth().currentUser;

    if (
      error.response?.status !== 401 ||
      !config ||
      config.hasRetriedFirebaseToken ||
      !user
    ) {
      return Promise.reject(error);
    }

    config.hasRetriedFirebaseToken = true;
    const token = await user.getIdToken(true);
    config.headers.Authorization = `Bearer ${token}`;

    return apiClient(config);
  },
);
