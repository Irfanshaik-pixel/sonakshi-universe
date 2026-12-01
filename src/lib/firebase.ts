import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import rawConfig from '../../firebase-applet-config.json';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'amzadshaik250@gmail.com';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || rawConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || rawConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || rawConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || rawConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || rawConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || rawConfig.appId,
};

const firestoreDatabaseId =
  import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || rawConfig.firestoreDatabaseId;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const MAX_VIDEO_UPLOAD_BYTES = 85 * 1024 * 1024;
const MAX_IMAGE_UPLOAD_BYTES = 18 * 1024 * 1024;

/**
 * Uploads an image Blob or video File to Firebase Storage under the configured bucket.
 * Surfaces clear setup guidance if Storage rules or bucket provisioning are missing in Firebase Console.
 */
export async function uploadMediaToStorage(
  file: Blob,
  folderPath: string,
  fileName: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const cleanName = fileName.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 80) || 'asset';
  const isVideo = file.type.startsWith('video/');
  const isImage = file.type.startsWith('image/');

  if (!isVideo && !isImage) {
    throw new Error('Only image and video files can be uploaded.');
  }
  if (isVideo && file.size > MAX_VIDEO_UPLOAD_BYTES) {
    throw new Error('Video files must be 85 MB or smaller for smooth playback.');
  }
  if (isImage && file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error('Image file is larger than 18 MB even after optimization.');
  }

  const objectRef = ref(storage, `${folderPath}/${Date.now()}-${cleanName}`);
  const task = uploadBytesResumable(objectRef, file, {
    contentType: file.type || (isVideo ? 'video/mp4' : 'image/webp'),
    cacheControl: 'public, max-age=31536000',
  });

  return new Promise<string>((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => {
        const code = (error as { code?: string })?.code || '';
        if (
          code === 'storage/unauthorized' ||
          code === 'storage/unauthenticated' ||
          code === 'storage/unknown'
        ) {
          reject(
            new Error(
              'Firebase Storage upload was blocked by Storage permissions. Ensure Firebase Storage is enabled and Storage security rules allow authenticated uploads in your Firebase Console, or paste a hosted HTTPS URL below.'
            )
          );
          return;
        }
        reject(new Error(error.message || 'Unable to upload file to Firebase Storage.'));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Could not resolve download URL.'));
        }
      }
    );
  });
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

// Blueprint validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  idRegex: /^[a-zA-Z0-9_-]+$/,
  idMax: 128,
  inviteCodeMin: 4,
  inviteCodeMax: 64,
  displayNameMax: 100,
  relationshipMax: 80,
  contributorRelationshipMax: 100,
  titleMax: 160,
  wishBodyMax: 3000,
  birthdayWishMax: 800,
  sharedMemoryMax: 2000,
  optionalSurpriseMax: 1500,
  contributorLetterMax: 3500,
  starLabelMax: 60,
  maxPhotosPerEntry: 4,
  photoCaptionMax: 300,
  captionMax: 1000,
  subSlotMax: 64,
  narrativeMax: 2000,
  siteBodyMax: 8000,
  urlMax: 800,
  wishUrlMax: 600,
  subtitleMax: 240,
  dateLabelMax: 60,
  locationMax: 120,
  signatureMax: 120,
};
