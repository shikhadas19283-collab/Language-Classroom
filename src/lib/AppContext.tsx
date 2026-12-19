import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import type { Lang } from './i18n';
import { t as translate } from './i18n';
import type { StaffRole } from './types';

export type ViewerRole = 'host' | 'teacher' | 'student' | 'guest';
export const ADMIN_EMAIL = 'shifasarker528@gmail.com';

interface AuthSession {
  user: User;
}

interface AppContextType {
  user: User | null;
  session: AuthSession | null;
  role: ViewerRole;
  roleLoading: boolean;
  authLoading: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isManaging: boolean;
  isStudent: boolean;
  staffRole: StaffRole | 'admin' | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  signUp: (email: string, password: string, name: string) => Promise<string | null>;
  signUpStudent: (email: string, password: string, meta: { name: string }) => Promise<string | null>;
  signOut: () => Promise<void>;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | null>(null);

function authErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/email-already-in-use': 'This email is already registered. Please sign in.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/popup-closed-by-user': 'The Google sign-in window was closed.',
    'auth/popup-blocked': 'Your browser blocked the Google sign-in window.',
  };
  return messages[code] ?? 'Authentication failed. Please try again.';
}

async function saveUserProfile(user: User, role: ViewerRole = 'student', name?: string) {
  await setDoc(
    doc(db, 'users', user.uid),
    {
      email: user.email ?? '',
      displayName: name || user.displayName || '',
      role,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<ViewerRole>('guest');
  const [authLoading, setAuthLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setRoleLoading(true);

      if (!nextUser) {
        setRole('guest');
        setRoleLoading(false);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await getDoc(doc(db, 'users', nextUser.uid));
        const storedRole = profile.data()?.role;
        const resolvedRole: ViewerRole =
          storedRole === 'host' || storedRole === 'teacher' || storedRole === 'student'
            ? storedRole
            : nextUser.email?.toLowerCase() === ADMIN_EMAIL
              ? 'host'
              : 'student';

        if (!profile.exists()) {
          await saveUserProfile(nextUser, resolvedRole);
        }
        setRole(resolvedRole);
      } catch {
        setRole(nextUser.email?.toLowerCase() === ADMIN_EMAIL ? 'host' : 'student');
      } finally {
        setRoleLoading(false);
        setAuthLoading(false);
      }
    });
  }, []);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return null;
    } catch (error) {
      return authErrorMessage((error as { code?: string }).code ?? '');
    }
  };

  const signInWithGoogle = async (): Promise<string | null> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const profile = await getDoc(doc(db, 'users', result.user.uid));
      if (!profile.exists()) await saveUserProfile(result.user, 'student');
      return null;
    } catch (error) {
      return authErrorMessage((error as { code?: string }).code ?? '');
    }
  };

  const signUp = async (email: string, password: string, name: string): Promise<string | null> => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) await updateProfile(result.user, { displayName: name.trim() });
      await saveUserProfile(result.user, 'student', name.trim());
      return null;
    } catch (error) {
      return authErrorMessage((error as { code?: string }).code ?? '');
    }
  };

  const signUpStudent = (email: string, password: string, meta: { name: string }) =>
    signUp(email, password, meta.name);

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const setLang = (nextLang: Lang) => {
    setLangState(nextLang);
    document.documentElement.lang = nextLang;
  };

  const isAdmin = role === 'host';
  const isTeacher = role === 'teacher' || isAdmin;
  const isManaging = isAdmin;
  const isStudent = role === 'student';
  const staffRole: StaffRole | 'admin' | null = isAdmin ? 'admin' : role === 'teacher' ? 'teacher' : null;

  return (
    <AppContext.Provider
      value={{
        user,
        session: user ? { user } : null,
        role,
        roleLoading,
        authLoading,
        isAdmin,
        isTeacher,
        isManaging,
        isStudent,
        staffRole,
        signIn,
        signInWithGoogle,
        signUp,
        signUpStudent,
        signOut,
        lang,
        setLang,
        t: (key: string) => translate(key, lang),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
