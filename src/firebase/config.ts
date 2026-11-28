import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  browserLocalPersistence,
  inMemoryPersistence,
  setPersistence,
  onAuthStateChanged,
  Auth,
  User,
} from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { FirestoreErrorInfo, OperationType } from '../types';

// Safely load firebase-applet-config.json if present without breaking builds when gitignored/deleted
const appletConfigModules = import.meta.glob('../../firebase-applet-config.json', {
  eager: true,
  import: 'default',
}) as Record<string, Record<string, string>>;
const rawConfig: Record<string, string> = Object.values(appletConfigModules)[0] || {};

export const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY?.trim() ||
    rawConfig.apiKey ||
    'AIzaSyCJ63xxX14leqjFa5ErEfkpKOSN813ZTU4',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ||
    rawConfig.authDomain ||
    'dentel-267c1.firebaseapp.com',
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    rawConfig.projectId ||
    'dentel-267c1',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
    rawConfig.storageBucket ||
    'dentel-267c1.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ||
    rawConfig.messagingSenderId ||
    '470996114959',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID?.trim() ||
    rawConfig.appId ||
    '1:470996114959:web:ee34c31777dbedbae70d7a',
};

export const app: FirebaseApp = !getApps().length
  ? initializeApp(firebaseConfig)
  : getApps()[0];

// Strictly initialize default Firestore instance without a custom databaseId string
export const db: Firestore = getFirestore(app);

// Log projectId on startup to verify it equals "dentel-267c1"
console.log('Firestore startup projectId:', db.app.options.projectId);

// Use getAuth(app) so browserPopupRedirectResolver is registered by default for signInWithPopup
export const auth: Auth = getAuth(app);

let authPersistenceMode: 'local' | 'memory' = 'local';

async function configureAuthPersistence(authInstance: Auth): Promise<'local' | 'memory'> {
  try {
    await setPersistence(authInstance, browserLocalPersistence);
    authPersistenceMode = 'local';
    return 'local';
  } catch (localErr) {
    console.warn(
      '[Firebase Auth] browserLocalPersistence blocked in iframe; falling back to inMemoryPersistence:',
      localErr
    );
    try {
      await setPersistence(authInstance, inMemoryPersistence);
      authPersistenceMode = 'memory';
    } catch (memErr) {
      console.warn('[Firebase Auth] Failed to configure inMemoryPersistence fallback:', memErr);
    }
    return 'memory';
  }
}

function createAuthInitPromise(authInstance: Auth): Promise<User | null> {
  return new Promise<User | null>(resolve => {
    let settled = false;
    const finish = (user: User | null) => {
      if (settled) return;
      settled = true;
      resolve(user);
    };

    const timer = setTimeout(() => {
      finish(authInstance.currentUser || null);
    }, 3000);

    try {
      const unsubscribe = onAuthStateChanged(
        authInstance,
        user => {
          clearTimeout(timer);
          unsubscribe();
          finish(user);
        },
        () => {
          clearTimeout(timer);
          finish(authInstance.currentUser || null);
        }
      );
    } catch {
      clearTimeout(timer);
      finish(authInstance.currentUser || null);
    }
  });
}

const authPersistenceReadyPromise: Promise<'local' | 'memory'> = configureAuthPersistence(auth);
const authInitReadyPromise: Promise<User | null> = authPersistenceReadyPromise.then(() =>
  createAuthInitPromise(auth)
);

export async function ensureAuthPersistence(): Promise<'local' | 'memory'> {
  return authPersistenceReadyPromise;
}

export async function waitForAuthInit(): Promise<User | null> {
  await authPersistenceReadyPromise;
  return authInitReadyPromise;
}

export function getAuthPersistenceMode(): 'local' | 'memory' {
  return authPersistenceMode;
}

/**
 * Pub/Sub toast notification channel for Cloud Firestore operations & error diagnostics
 */
export interface StorageSyncNotice {
  id: string;
  target: 'firestore' | 'error';
  operation: OperationType;
  path: string;
  title: string;
  detail: string;
  authEmail: string;
  errorCode?: string;
  errorMessage?: string;
  timestamp: number;
}

type StorageSyncListener = (notice: StorageSyncNotice) => void;
const syncListeners = new Set<StorageSyncListener>();

export function subscribeStorageSyncNotices(listener: StorageSyncListener): () => void {
  syncListeners.add(listener);
  return () => {
    syncListeners.delete(listener);
  };
}

export function emitStorageSyncNotice(
  notice: Omit<StorageSyncNotice, 'id' | 'timestamp' | 'authEmail'> & { authEmail?: string }
): void {
  const fullNotice: StorageSyncNotice = {
    ...notice,
    authEmail: notice.authEmail ?? (auth?.currentUser?.email || 'null (unauthenticated)'),
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  syncListeners.forEach(listener => {
    try {
      listener(fullNotice);
    } catch (err) {
      console.warn('Error in storage sync toast listener:', err);
    }
  });
}

/**
 * Logs the full error.code, error.message, and target document path to the console
 * and triggers the visible Firestore Error toast banner.
 */
export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  targetPath: string,
  options: { showToast?: boolean; customTitle?: string } = { showToast: true }
): { code: string; message: string; path: string } {
  const rawErr = error as { code?: string; message?: string } | undefined;
  const code =
    typeof rawErr?.code === 'string' && rawErr.code
      ? rawErr.code
      : 'firestore/operation-failed';
  const message =
    error instanceof Error
      ? error.message
      : typeof rawErr?.message === 'string'
      ? rawErr.message
      : String(error);

  const currentAuthUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: message,
    operationType,
    path: targetPath,
    authInfo: {
      userId: currentAuthUser?.uid || null,
      email: currentAuthUser?.email || null,
      emailVerified: currentAuthUser?.emailVerified || null,
      isAnonymous: currentAuthUser?.isAnonymous || null,
      tenantId: currentAuthUser?.tenantId || null,
      providerInfo:
        currentAuthUser?.providerData?.map(p => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };

  console.warn(
    `[Firestore ${operationType.toUpperCase()} Notice] path="${targetPath}" | error.code="${code}" | error.message="${message}"`,
    {
      code,
      message,
      targetPath,
      operationType,
      authInfo: errInfo.authInfo,
    }
  );

  if (options.showToast !== false) {
    emitStorageSyncNotice({
      target: 'error',
      operation: operationType,
      path: targetPath,
      title: options.customTitle || 'Cloud Firestore Error',
      detail: `Firestore ${operationType} failed on "${targetPath}"`,
      authEmail: currentAuthUser?.email || 'null (unauthenticated)',
      errorCode: code,
      errorMessage: message,
    });
  }

  return { code, message, path: targetPath };
}

export async function testConnection(): Promise<boolean> {
  await waitForAuthInit();
  const isConfigured = Boolean(db && db.app.options.projectId);
  if (isConfigured) {
    console.info(`Firebase Firestore ready (projectId: ${db.app.options.projectId}).`);
  }
  return isConfigured;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const targetPath = path || 'unknown-path';
  const { message } = logFirestoreError(error, operationType, targetPath, { showToast: true });
  throw new Error(message);
}
