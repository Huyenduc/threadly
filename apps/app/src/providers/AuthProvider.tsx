import {
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
  type User,
} from "@react-native-firebase/auth";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppUser } from "@/api/auth";
import { AppLoadingScreen } from "@/components/AppLoadingScreen";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUserQuery";
import { clearQueryCache } from "@/libs/query";

type AuthContextValue = {
  user: User | null;
  appUser: AppUser | null;
  error: unknown | null;
  isLoading: boolean;
  isSignedIn: boolean;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = PropsWithChildren<{
  areFontsReady: boolean;
}>;

export function AuthProvider({ children, areFontsReady }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isFirebaseLoading, setFirebaseLoading] = useState(true);
  const [isInitialLoadingComplete, setInitialLoadingComplete] = useState(false);
  const currentUserQuery = useCurrentUserQuery(user?.uid ?? null);
  const isUserLoading = user !== null && currentUserQuery.isFetching;
  const isLoading = isFirebaseLoading || isUserLoading || !areFontsReady;
  const appUser =
    currentUserQuery.data && !currentUserQuery.isError
      ? currentUserQuery.data
      : null;

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      scopes: ["profile", "email"],
      profileImageSize: 160,
    });

    return onAuthStateChanged(getAuth(), (nextUser) => {
      setUser(nextUser);
      setFirebaseLoading(false);
    });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) {
      return false;
    }

    const { idToken } = response.data;
    if (!idToken) {
      throw new Error("Google Sign-In did not return an ID token.");
    }

    const credential = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(getAuth(), credential);
    return true;
  }, []);

  const signOut = useCallback(async () => {
    await clearQueryCache();
    await firebaseSignOut(getAuth());
  }, []);

  const value = useMemo(
    () => ({
      user,
      appUser,
      error: currentUserQuery.error,
      isLoading,
      isSignedIn: user !== null && appUser !== null,
      signInWithGoogle,
      signOut,
    }),
    [
      appUser,
      currentUserQuery.error,
      isLoading,
      signInWithGoogle,
      signOut,
      user,
    ],
  );

  if (!isInitialLoadingComplete) {
    return (
      <AppLoadingScreen
        isLoading={isLoading}
        onAnimationFinish={() => setInitialLoadingComplete(true)}
      />
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
