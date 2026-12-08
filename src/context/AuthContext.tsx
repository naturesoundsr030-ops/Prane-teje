import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {auth, googleProvider, isClinicianAdmin} from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      let message =
        'Nuk u arrit hyrja me Google. Kontrolloni lidhjen ose provoni në shfletuesin Chrome/Safari.';
      if (msg.includes('popup-closed')) {
        message = 'Dritarja e hyrjes u mbyll para se të përfundonte.';
      } else if (msg.includes('popup-blocked')) {
        message =
          'Shfletuesi bllokoi dritaren e Google. Lejoni pop-up ose hapeni faqen direkt në Chrome/Safari.';
      } else if (msg.includes('unauthorized-domain')) {
        message =
          'Ky domen duhet shtuar te Firebase Authorized Domains që hyrja me Google të funksionojë.';
      }
      setAuthError(message);
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const isAdmin = isClinicianAdmin(user?.email, user?.emailVerified);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authError,
        signingIn,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
