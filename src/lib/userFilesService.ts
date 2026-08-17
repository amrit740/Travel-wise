import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';

export interface UserStoredFile {
  id: string;
  user_id: string;
  name: string;
  size: string;
  size_bytes: number;
  type: string;
  category: 'ticket' | 'passport' | 'voucher' | 'photo' | 'document' | 'other';
  data_url: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Fetch all files belonging strictly to the specified user
 */
export async function getUserFilesFromFirestore(userId: string): Promise<UserStoredFile[]> {
  if (!userId) return [];
  try {
    const filesCol = collection(db, 'files');
    const q = query(filesCol, where('user_id', '==', userId));
    const snap = await getDocs(q);
    const files: UserStoredFile[] = [];
    snap.forEach((d) => {
      files.push(d.data() as UserStoredFile);
    });
    // Sort descending by created_at
    files.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return files;
  } catch (err) {
    console.warn('Error loading user files from Firestore:', err);
    // Fallback to local storage cache if offline
    try {
      const local = localStorage.getItem(`travel_wise_user_files_${userId}`);
      if (local) return JSON.parse(local);
    } catch {
      // ignore
    }
    return [];
  }
}

/**
 * Save / Upload a new file for the authenticated user
 */
export async function saveUserFileToFirestore(
  userId: string,
  file: {
    name: string;
    size: string;
    size_bytes: number;
    type: string;
    category: UserStoredFile['category'];
    data_url: string;
    notes?: string;
  }
): Promise<UserStoredFile> {
  if (!userId) throw new Error('Authentication required to upload files.');

  const fileId = `file-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const now = new Date().toISOString();

  const newFileRecord: UserStoredFile = {
    id: fileId,
    user_id: userId,
    name: file.name,
    size: file.size,
    size_bytes: file.size_bytes,
    type: file.type,
    category: file.category || 'document',
    data_url: file.data_url,
    notes: file.notes || '',
    created_at: now,
    updated_at: now,
  };

  try {
    const fileRef = doc(db, 'files', fileId);
    await setDoc(fileRef, newFileRecord);
  } catch (err) {
    console.warn('Firestore file save warning:', err);
  }

  // Also cache locally
  try {
    const existing = await getUserFilesFromFirestore(userId);
    const updated = [newFileRecord, ...existing.filter((f) => f.id !== fileId)];
    localStorage.setItem(`travel_wise_user_files_${userId}`, JSON.stringify(updated));
  } catch {
    // ignore
  }

  return newFileRecord;
}

/**
 * Delete a file owned by the user
 */
export async function deleteUserFileFromFirestore(fileId: string, userId: string): Promise<void> {
  if (!fileId || !userId) return;

  try {
    const fileRef = doc(db, 'files', fileId);
    await deleteDoc(fileRef);
  } catch (err) {
    console.warn('Firestore file delete warning:', err);
  }

  // Update local cache
  try {
    const local = localStorage.getItem(`travel_wise_user_files_${userId}`);
    if (local) {
      const parsed: UserStoredFile[] = JSON.parse(local);
      const filtered = parsed.filter((f) => f.id !== fileId);
      localStorage.setItem(`travel_wise_user_files_${userId}`, JSON.stringify(filtered));
    }
  } catch {
    // ignore
  }
}
