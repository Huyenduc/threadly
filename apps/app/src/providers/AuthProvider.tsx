import {
  type User as FirebaseUser,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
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
import { bootstrapCurrentUser } from "@/api/auth";
import { AppLoadingScreen } from "@/components/AppLoadingScreen";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUserQuery";
import { clearQueryCache, queryClient } from "@/libs/query";
import type { User } from "@/types/auth";

type AuthContextValue = {
  user: User | null;
  error: unknown | null;
  isLoading: boolean;
  isSignedIn: boolean;
  hasCompletedOnboarding: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = PropsWithChildren<{
  areFontsReady: boolean;
}>;

export function AuthProvider({ children, areFontsReady }: AuthProviderProps) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseLoading, setFirebaseLoading] = useState(true);
  const [isInitialLoadingComplete, setInitialLoadingComplete] = useState(false);
  const currentUserQuery = useCurrentUserQuery(firebaseUser?.uid ?? null);
  const isUserLoading = firebaseUser !== null && currentUserQuery.isFetching;
  const isLoading = isFirebaseLoading || isUserLoading || !areFontsReady;
  const user =
    currentUserQuery.data && !currentUserQuery.isError
      ? currentUserQuery.data
      : null;

  const hasCompletedOnboarding = useMemo(() => {
    if (!user) {
      return false;
    }
    return (
      user.username !== null &&
      user.username.trim() !== "" &&
      user.profile?.birthday !== null &&
      user.profile?.birthday !== undefined
    );
  }, [user]);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      scopes: ["profile", "email"],
      profileImageSize: 160,
    });

    return onAuthStateChanged(getAuth(), (nextUser) => {
      setFirebaseUser(nextUser);
      setFirebaseLoading(false);
    });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) {
      return null;
    }

    const { idToken } = response.data;
    if (!idToken) {
      throw new Error("Google Sign-In did not return an ID token.");
    }

    const credential = GoogleAuthProvider.credential(idToken);
    const userCredential = await signInWithCredential(getAuth(), credential);

    return queryClient.fetchQuery({
      queryKey: QUERY_KEYS.AUTH.currentUser(userCredential.user.uid),
      queryFn: bootstrapCurrentUser,
      staleTime: 0,
    });
  }, []);

  const signOut = useCallback(async () => {
    await clearQueryCache();
    await firebaseSignOut(getAuth());
  }, []);

  const value = useMemo(
    () => ({
      user,
      error: currentUserQuery.error,
      isLoading,
      isSignedIn: firebaseUser !== null && user !== null,
      hasCompletedOnboarding,
      signInWithGoogle,
      signOut,
    }),
    [
      currentUserQuery.error,
      firebaseUser,
      isLoading,
      signInWithGoogle,
      signOut,
      user,
      hasCompletedOnboarding,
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
