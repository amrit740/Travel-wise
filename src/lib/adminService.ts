import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { User, Trip } from '../types';
import { apiAdmin } from '../services/api';

export const PRIMARY_ADMIN_UID = 'XC8gCPzcvGMKBiIfRc5Q6X59VV63';
export const ADMIN_EMAILS = [
  'amritis2415@gmail.com',
  'anjalireal24@gmail.com',
  'admin@travelwise.ai',
  'admin@aitripplanner.com',
];
export const ADMIN_UIDS = [PRIMARY_ADMIN_UID, 'usr-admin-001'];

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role?: string;
  status?: 'active' | 'suspended';
  profile_image?: string;
  created_at: string;
  filesCount: number;
  files: AdminUserFile[];
  tripsCount: number;
}

export interface AdminUserFile {
  id: string;
  name: string;
  url: string;
  size?: string;
  type: 'profile_image' | 'reservation_ticket' | 'trip_cover' | 'document';
  sourceTitle: string;
  uploadedAt?: string;
  tripId?: string;
}

/**
 * Checks whether a given UID, email, or user object has administrative privileges
 */
export function checkIsAdmin(userOrUid?: string | null | { id?: string; email?: string; role?: string }): boolean {
  if (!userOrUid) {
    const currentFb = auth.currentUser;
    if (currentFb) {
      if (ADMIN_UIDS.includes(currentFb.uid)) return true;
      if (currentFb.email && ADMIN_EMAILS.includes(currentFb.email.toLowerCase().trim())) return true;
    }
    return false;
  }

  if (typeof userOrUid === 'object' && userOrUid !== null) {
    if (userOrUid.role === 'admin') return true;
    if (userOrUid.id && ADMIN_UIDS.includes(userOrUid.id)) return true;
    if (userOrUid.email && ADMIN_EMAILS.includes(userOrUid.email.toLowerCase().trim())) return true;
    return false;
  }

  if (typeof userOrUid === 'string') {
    if (ADMIN_UIDS.includes(userOrUid)) return true;
    if (ADMIN_EMAILS.includes(userOrUid.toLowerCase().trim())) return true;
  }

  const currentFb = auth.currentUser;
  if (currentFb) {
    if (ADMIN_UIDS.includes(currentFb.uid)) return true;
    if (currentFb.email && ADMIN_EMAILS.includes(currentFb.email.toLowerCase().trim())) return true;
  }

  return false;
}

export const ADMIN_UID = PRIMARY_ADMIN_UID;

/**
 * Loads all users from Firestore + Backend along with their uploaded files and metadata (Admin only)
 */
export async function getAdminUsersAndFiles(currentUser?: User | null): Promise<AdminUserRecord[]> {
  const currentUid = currentUser?.id || auth.currentUser?.uid;
  const currentEmail = currentUser?.email || auth.currentUser?.email;
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(currentUid) || checkIsAdmin(currentEmail);

  if (!isAdm) {
    throw new Error('Unauthorized: Admin access required.');
  }

  const mergedUsersMap = new Map<string, AdminUserRecord>();

  // 1. Try querying Firestore
  try {
    const usersCollection = collection(db, 'users');
    const userSnapshots = await getDocs(usersCollection);

    const tripsCollection = collection(db, 'trips');
    const tripSnapshots = await getDocs(tripsCollection);

    const tripsByUser: Record<string, Trip[]> = {};
    tripSnapshots.forEach((docSnap) => {
      const trip = docSnap.data() as Trip;
      if (trip && trip.user_id) {
        if (!tripsByUser[trip.user_id]) {
          tripsByUser[trip.user_id] = [];
        }
        tripsByUser[trip.user_id].push(trip);
      }
    });

    userSnapshots.forEach((docSnap) => {
      const u = docSnap.data() as User & { status?: 'active' | 'suspended' };
      const uid = docSnap.id || u.id;
      const userTrips = tripsByUser[uid] || [];
      const files: AdminUserFile[] = [];

      // A. Profile avatar
      if (u.profile_image) {
        files.push({
          id: `file-avatar-${uid}`,
          name: `${u.name || 'User'} Profile Avatar`,
          url: u.profile_image,
          size: u.profile_image.startsWith('data:') ? 'Custom Upload' : 'External/Cloud',
          type: 'profile_image',
          sourceTitle: 'Account Profile Photo',
          uploadedAt: u.created_at,
        });
      }

      // B. Scan all user trips for attachments & tickets
      userTrips.forEach((trip) => {
        if (trip.cover_image && (trip.cover_image.startsWith('data:') || trip.cover_image.startsWith('http'))) {
          files.push({
            id: `file-cover-${trip.id}`,
            name: `${trip.title || 'Trip'} Banner Image`,
            url: trip.cover_image,
            size: trip.cover_image.startsWith('data:') ? 'Uploaded Image' : 'Cloud Photo',
            type: 'trip_cover',
            sourceTitle: `Trip: ${trip.destination || trip.title}`,
            uploadedAt: trip.created_at,
            tripId: trip.id,
          });
        }
      });

      const userRole = u.role || (checkIsAdmin({ id: uid, email: u.email }) ? 'admin' : 'user');

      mergedUsersMap.set(uid, {
        id: uid,
        name: u.name || 'Anonymous Traveler',
        email: u.email || 'No email provided',
        role: userRole,
        status: u.status || 'active',
        profile_image: u.profile_image,
        created_at: u.created_at || new Date().toISOString(),
        filesCount: files.length,
        files,
        tripsCount: userTrips.length,
      });
    });
  } catch (firestoreErr) {
    console.warn('Firestore fetch encountered an issue, syncing with backend server:', firestoreErr);
  }

  // 2. Query Backend Admin API to merge any backend/local accounts and newly registered accounts
  try {
    const backendData = await apiAdmin.getUsersAndFiles(currentUser || { email: currentEmail, id: currentUid, role: 'admin' });
    if (backendData && Array.isArray(backendData.users)) {
      backendData.users.forEach((bUser) => {
        const existing = mergedUsersMap.get(bUser.id) || Array.from(mergedUsersMap.values()).find((u) => u.email.toLowerCase() === bUser.email.toLowerCase());
        if (existing) {
          // Merge files without duplicates
          const fileMap = new Map<string, AdminUserFile>();
          (existing.files || []).forEach((f) => fileMap.set(f.id, f));
          (bUser.files || []).forEach((f: AdminUserFile) => fileMap.set(f.id, f));

          existing.files = Array.from(fileMap.values());
          existing.filesCount = existing.files.length;
          existing.tripsCount = Math.max(existing.tripsCount || 0, bUser.tripsCount || 0);
          if (bUser.role) existing.role = bUser.role;
          if (bUser.status) existing.status = bUser.status;
        } else {
          mergedUsersMap.set(bUser.id, bUser);
        }
      });
    }
  } catch (backendErr) {
    console.warn('Backend admin fetch error:', backendErr);
  }

  // 3. Ensure the active Admin user appears in the registry
  if (currentEmail) {
    const hasAdminInList = Array.from(mergedUsersMap.values()).some((u) => u.email.toLowerCase() === currentEmail.toLowerCase());
    if (!hasAdminInList) {
      const activeAdminRecord: AdminUserRecord = {
        id: currentUid || `admin-${Date.now()}`,
        name: currentUser?.name || auth.currentUser?.displayName || 'Administrator',
        email: currentEmail,
        role: 'admin',
        status: 'active',
        profile_image: currentUser?.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        created_at: currentUser?.created_at || new Date().toISOString(),
        filesCount: 1,
        files: [
          {
            id: `file-avatar-${currentUid || 'admin'}`,
            name: 'Admin Profile Avatar',
            url: currentUser?.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
            type: 'profile_image',
            sourceTitle: 'Account Profile Photo',
            uploadedAt: new Date().toISOString(),
          },
        ],
        tripsCount: 0,
      };
      mergedUsersMap.set(activeAdminRecord.id, activeAdminRecord);
    }
  }

  const result = Array.from(mergedUsersMap.values());
  return result;
}

/**
 * Update user role (Admin action)
 */
export async function updateUserRoleAsAdmin(userId: string, newRole: string, currentUser?: User | null): Promise<void> {
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(auth.currentUser);
  if (!isAdm) throw new Error('Unauthorized: Admin access required.');

  // Update in Firestore
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      role: newRole,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Firestore role update note:', err);
  }

  // Update in backend
  try {
    await apiAdmin.updateRole(userId, newRole, currentUser);
  } catch (err) {
    console.warn('Backend role update note:', err);
  }
}

/**
 * Update user status (e.g. active vs suspended) (Admin action)
 */
export async function updateUserStatusAsAdmin(userId: string, status: 'active' | 'suspended', currentUser?: User | null): Promise<void> {
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(auth.currentUser);
  if (!isAdm) throw new Error('Unauthorized: Admin access required.');

  // Update in Firestore
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      status,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Firestore status update note:', err);
  }

  // Update in backend
  try {
    await apiAdmin.updateStatus(userId, status, currentUser);
  } catch (err) {
    console.warn('Backend status update note:', err);
  }
}

/**
 * Delete a user profile and their data (Admin action)
 */
export async function deleteUserAsAdmin(userId: string, currentUser?: User | null): Promise<void> {
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(auth.currentUser);
  if (!isAdm) throw new Error('Unauthorized: Admin access required.');
  if (userId === PRIMARY_ADMIN_UID || userId === 'usr-admin-001') {
    throw new Error('Cannot delete primary administrator account.');
  }

  // 1. Delete from Firestore
  try {
    const tripsCol = collection(db, 'trips');
    const q = query(tripsCol, where('user_id', '==', userId));
    const snap = await getDocs(q);
    const deletePromises: Promise<void>[] = [];
    snap.forEach((d) => {
      deletePromises.push(deleteDoc(doc(db, 'trips', d.id)));
    });
    await Promise.all(deletePromises);

    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
  } catch (err) {
    console.warn('Firestore delete note:', err);
  }

  // 2. Delete from backend
  try {
    await apiAdmin.deleteUser(userId, currentUser);
  } catch (err) {
    console.warn('Backend delete note:', err);
  }
}

/**
 * Get all trips for a specific user (Admin inspection)
 */
export async function getUserTripsForAdmin(userId: string, currentUser?: User | null): Promise<Trip[]> {
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(auth.currentUser);
  if (!isAdm) throw new Error('Unauthorized: Admin access required.');

  const tripsMap = new Map<string, Trip>();

  // 1. Try Firestore
  try {
    const tripsCol = collection(db, 'trips');
    const q = query(tripsCol, where('user_id', '==', userId));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const trip = d.data() as Trip;
      if (trip && trip.id) tripsMap.set(trip.id, trip);
    });
  } catch (err) {
    console.warn('Firestore trips fetch note:', err);
  }

  // 2. Try Backend
  try {
    const backendTrips = await apiAdmin.getUserTrips(userId, currentUser);
    if (Array.isArray(backendTrips)) {
      backendTrips.forEach((t) => {
        if (t && t.id) tripsMap.set(t.id, t);
      });
    }
  } catch (err) {
    console.warn('Backend user trips fetch note:', err);
  }

  return Array.from(tripsMap.values());
}

/**
 * Delete a trip on behalf of admin moderation
 */
export async function deleteTripAsAdmin(tripId: string, currentUser?: User | null): Promise<void> {
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(auth.currentUser);
  if (!isAdm) throw new Error('Unauthorized: Admin access required.');

  // Firestore
  try {
    const tripRef = doc(db, 'trips', tripId);
    await deleteDoc(tripRef);
  } catch (err) {
    console.warn('Firestore trip delete note:', err);
  }

  // Backend
  try {
    await apiAdmin.deleteTrip(tripId, currentUser);
  } catch (err) {
    console.warn('Backend trip delete note:', err);
  }
}

/**
 * Delete a file or avatar as admin
 */
export async function deleteFileAsAdmin(file: AdminUserFile, userId: string, currentUser?: User | null): Promise<void> {
  const isAdm = checkIsAdmin(currentUser) || checkIsAdmin(auth.currentUser);
  if (!isAdm) throw new Error('Unauthorized: Admin access required.');

  if (file.type === 'profile_image') {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        profile_image: '',
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('Firestore file delete note:', err);
    }
  } else if (file.type === 'trip_cover' && file.tripId) {
    try {
      const tripRef = doc(db, 'trips', file.tripId);
      await updateDoc(tripRef, {
        cover_image: '',
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('Firestore file delete note:', err);
    }
  }
}
