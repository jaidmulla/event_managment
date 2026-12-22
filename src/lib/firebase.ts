/**
 * Firebase Initialization — STRICT Spark Plan Architecture.
 * Uses Authentication and Cloud Firestore ONLY.
 * Firebase Storage is intentionally NOT imported or used.
 * Compressed Base64 images are stored in separate Firestore /media documents.
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const loadFirebase = () => import('./firebaseRuntime');

export function isLocalPreviewAllowed(): boolean {
  return import.meta.env.DEV || (typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname));
}