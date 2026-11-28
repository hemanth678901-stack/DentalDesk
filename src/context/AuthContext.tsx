import React, { createContext, useContext, useState, useEffect } from 'react';
import { StaffProfile, StaffRole } from '../types';
import { auth, db, ensureAuthPersistence, firebaseConfig } from '../firebase/config';
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  browserPopupRedirectResolver,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

interface AuthContextType {
  currentUser: StaffProfile | null;
  firebaseUser: User | null;
  isAuthInitialized: boolean;
  isFirebaseAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  loginWithCredentials: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function buildProfileFromFirebaseUser(
  user: User,
  role: StaffRole = 'receptionist',
  isActive = true
): StaffProfile {
  return {
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'Staff Member',
    email: user.email || '',
    role,
    isActive,
    createdAt: new Date().toISOString(),
  };
}

async function resolveStaffProfile(user: User): Promise<StaffProfile> {
  try {
    const snap = await getDoc(doc(db, 'staff', user.uid));
    if (snap.exists()) {
      const data = snap.data() as Partial<StaffProfile>;
      const role: StaffRole =
        data.role === 'admin' || data.role === 'doctor' || data.role === 'receptionist'
          ? data.role
          : 'receptionist';
      return {
        uid: user.uid,
        displayName:
          data.displayName || user.displayName || user.email?.split('@')[0] || 'Staff Member',
        email: data.email || user.email || '',
        role,
        isActive: data.isActive !== false,
        createdAt: data.createdAt || new Date().toISOString(),
      };
    }
  } catch {
    // Fallback to default receptionist profile when staff directory doc is not present
  }
  return buildProfileFromFirebaseUser(user);
}

function assertFirebaseAuthConfigured() {
  if (!auth || !firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error(
      'Firebase credentials are missing. Configure your VITE_FIREBASE_* environment variables in .env (see .env.example).'
    );
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(() => auth?.currentUser || null);
  const [currentUser, setCurrentUser] = useState<StaffProfile | null>(() =>
    auth?.currentUser ? buildProfileFromFirebaseUser(auth.currentUser) : null
  );
  const [isAuthInitialized, setIsAuthInitialized] = useState<boolean>(() => !auth);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!auth) {
      setIsAuthInitialized(true);
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    ensureAuthPersistence()
      .then(() => {
        if (!mounted || !auth) return;
        unsubscribe = onAuthStateChanged(auth, async user => {
          if (!mounted) return;
          setFirebaseUser(user);
          setIsAuthInitialized(true);
          if (user) {
            const profile = await resolveStaffProfile(user);
            if (mounted) {
              setCurrentUser(profile);
            }
          } else {
            setCurrentUser(null);
          }
        });
      })
      .catch(err => {
        console.warn('Firebase Auth state listener note:', err);
        if (mounted) setIsAuthInitialized(true);
      });

    return () => {
      mounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const loginWithCredentials = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      assertFirebaseAuthConfigured();
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
        throw new Error('Please enter both your staff email address and password.');
      }

      await ensureAuthPersistence();
      const result = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      const profile = await resolveStaffProfile(result.user);
      setFirebaseUser(result.user);
      setCurrentUser(profile);
      return true;
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        throw new Error(
          'Invalid staff email or password. Verify that this account exists in Firebase Console → Authentication → Users, or use Continue with Google.'
        );
      }
      if (code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      }
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Email/Password sign-in is not enabled in Firebase Authentication. Enable it in Firebase Console → Authentication → Sign-in method, or use Continue with Google.'
        );
      }
      if (code === 'auth/too-many-requests') {
        throw new Error(
          'Too many failed sign-in attempts. Please wait a moment or use Continue with Google.'
        );
      }
      throw new Error(err?.message || 'Unable to sign in with Email & Password.');
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      assertFirebaseAuthConfigured();
      await ensureAuthPersistence();

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      // Explicitly pass browserPopupRedirectResolver so signInWithPopup never throws auth/argument-error
      const result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);

      const profile = await resolveStaffProfile(result.user);
      setFirebaseUser(result.user);
      setCurrentUser(profile);
      return true;
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        throw new Error('Google sign-in popup was closed before completing. Please try again.');
      }
      if (code === 'auth/popup-blocked') {
        throw new Error(
          'Browser popup was blocked inside this preview frame. Please allow popups for this site in your browser address bar and try again.'
        );
      }
      if (code === 'auth/unauthorized-domain') {
        throw new Error(
          `This domain (${window.location.hostname}) is not listed under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      }
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Google Sign-In provider is not enabled in Firebase Console → Authentication → Sign-in method.'
        );
      }
      throw new Error(err?.message || 'Google sign-in could not complete.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (auth) {
        await firebaseSignOut(auth).catch(() => {});
      }
    } finally {
      setFirebaseUser(null);
      setCurrentUser(null);
    }
  };

  const isFirebaseAuthenticated = Boolean(firebaseUser || auth?.currentUser);
  const isAdmin = currentUser?.role === 'admin' && currentUser?.isActive === true;
  const isStaff = Boolean(currentUser && currentUser.isActive === true);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        firebaseUser,
        isAuthInitialized,
        isFirebaseAuthenticated,
        isLoading,
        isAdmin,
        isStaff,
        loginWithCredentials,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
