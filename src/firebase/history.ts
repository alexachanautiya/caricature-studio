import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadString,
  getDownloadURL,
} from 'firebase/storage';
import { db, storage } from './config';

export interface GenerationRecord {
  id?: string;
  userId: string;
  name: string;
  role: string;
  style: string;
  eventType: string;
  provider: string;
  imageUrl: string;
  createdAt: Timestamp | null;
}

/** Upload a base64 / object-URL image to Firebase Storage and return a permanent URL */
export async function uploadGeneratedImage(
  userId: string,
  imageData: string,
  filename: string
): Promise<string> {
  // If it's a Pollinations/external URL (not base64), store it directly — no upload needed
  if (imageData.startsWith('http')) {
    return imageData;
  }

  const storageRef = ref(storage, `generations/${userId}/${Date.now()}_${filename}.png`);

  if (imageData.startsWith('data:')) {
    await uploadString(storageRef, imageData, 'data_url');
  } else {
    await uploadString(storageRef, imageData, 'base64');
  }

  return getDownloadURL(storageRef);
}

/** Save a generation record to Firestore */
export async function saveGeneration(record: Omit<GenerationRecord, 'id' | 'createdAt'>) {
  return addDoc(collection(db, 'generations'), {
    ...record,
    createdAt: serverTimestamp(),
  });
}

/** Fetch the last 20 generations for a user */
export async function getUserHistory(userId: string): Promise<GenerationRecord[]> {
  const q = query(
    collection(db, 'generations'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...(doc.data() as Omit<GenerationRecord, 'id'>),
  }));
}
