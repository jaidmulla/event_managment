import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { isFirebaseConfigured, isLocalPreviewAllowed, loadFirebase } from '../lib/firebase';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  mode: 'firebase' | 'demo';
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const DEMO_SESSION_KEY = 'trance_demo_admin_session_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseUser(u: User): AuthUser {
  return {
    uid: u.uid,
    email: u.email ?? 'admin@tranceevents.com',
    displayName: u.displayName ?? 'Admin',
    mode: 'firebase',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured) {
      let active = true;
      let stop: (() => void) | undefined;
      void loadFirebase().then(({ getAdminAuth, onAuthStateChanged }) => {
        if (!active) return;
        stop = onAuthStateChanged(getAdminAuth(), (fbUser) => {
          setUser(fbUser ? mapFirebaseUser(fbUser) : null);
          setLoading(false);
        }, () => { if (active) setLoading(false); });
      }).catch(() => { if (active) setLoading(false); });
      return () => { active = false; stop?.(); };
    }

    if (!isLocalPreviewAllowed()) {
      setUser(null);
      setLoading(false);
      return;
    }
    // Local preview mode (when Firebase env vars are not supplied yet)
    try {
      const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
      if (raw) {
        setUser(JSON.parse(raw) as AuthUser);
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!email.trim() || !password) {
      throw new Error('Please enter both your email address and password.');
    }
    if (isFirebaseConfigured) {
      const { getAdminAuth, signInWithEmailAndPassword } = await loadFirebase();
      const cred = await signInWithEmailAndPassword(getAdminAuth(), email.trim(), password);
      setUser(mapFirebaseUser(cred.user));
      return;
    }

    if (!isLocalPreviewAllowed()) throw new Error('Admin access is unavailable until Firebase Authentication is configured.');
    // Local demo sign-in accepts any valid email + non-empty password for UI verification
    const demoUser: AuthUser = {
      uid: 'local-admin-preview',
      email: email.trim(),
      displayName: 'Local Preview Admin',
      mode: 'demo',
    };
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const signOut = async () => {
    if (isFirebaseConfigured) {
      const { getAdminAuth, signOut: firebaseSignOut } = await loadFirebase();
      await firebaseSignOut(getAdminAuth());
      setUser(null);
      return;
    }
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isFirebaseConfigured, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
