import { clearQueryCache } from "@/libs/query";
import {
  GoogleAuthProvider,
  type User,
  signOut as firebaseSignOut,
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
} from "@react-native-firebase/auth";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import {
  type PropsWithChildren,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      scopes: ["profile", "email"],
      profileImageSize: 160,
    });

    return onAuthStateChanged(getAuth(), (nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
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
      isLoading,
      isSignedIn: user !== null,
      signInWithGoogle,
      signOut,
    }),
    [isLoading, signInWithGoogle, signOut, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
