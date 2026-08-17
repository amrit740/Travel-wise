import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserPreferences } from '../types';
import { apiAuth, getStoredToken, setStoredToken, removeStoredToken } from '../services/api';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile as firebaseUpdateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { checkIsAdmin, ADMIN_EMAILS } from '../lib/adminService';

interface AuthContextType {
  user: User | null;
  preferences: UserPreferences | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  signup: (name: string, email: string, pass: string) => Promise<void>;
  demoLogin: (role?: 'user' | 'admin') => Promise<void>;
  logout: () => void;
  updateProfile: (data: { name?: string; profile_image?: string }) => Promise<void>;
  updatePreferences: (data: Partial<UserPreferences>) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync Firebase Auth state listener
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        try {
          // Read user profile from Firestore if present
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userSnap = await getDoc(userDocRef);

          const isAdminUser = checkIsAdmin({ id: fbUser.uid, email: fbUser.email || undefined });
          let userData: User;
          if (userSnap.exists()) {
            const data = userSnap.data();
            userData = {
              id: fbUser.uid,
              name: data.name || fbUser.displayName || fbUser.email?.split('@')[0] || (isAdminUser ? 'TravelWise Admin' : 'Traveler'),
              email: fbUser.email || '',
              profile_image: data.profile_image || fbUser.photoURL || undefined,
              role: isAdminUser ? 'admin' : (data.role === 'admin' ? 'admin' : 'user'),
              created_at: data.created_at || new Date().toISOString(),
            };
          } else {
            userData = {
              id: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || (isAdminUser ? 'TravelWise Admin' : 'Traveler'),
              email: fbUser.email || '',
              profile_image: fbUser.photoURL || undefined,
              role: isAdminUser ? 'admin' : 'user',
              created_at: new Date().toISOString(),
            };
            // Save initial user profile to Firestore
            await setDoc(userDocRef, userData, { merge: true }).catch(() => {});
          }

          const defaultPrefs: UserPreferences = {
            id: `pref-${fbUser.uid}`,
            user_id: fbUser.uid,
            travel_style: ['Adventure', 'Cultural'],
            preferred_activities: ['Historical Sites', 'Photography'],
            food_preferences: ['Local Cuisine'],
            accommodation_preference: 'Hotel',
            transportation_preference: 'Mixed',
            preferred_budget: 50000,
            preferred_destinations: ['Goa', 'Jaipur', 'Kerala', 'Manali'],
          };

          if (isMounted) {
            setUser(userData);
            setPreferences(defaultPrefs);
            setStoredToken(await fbUser.getIdToken());
            // Sync to backend DB
            apiAuth.syncUser(userData).catch(() => {});
          }
        } catch (e) {
          console.warn('Error reading Firestore user profile, using Firebase user details:', e);
          const isAdminUser = checkIsAdmin({ id: fbUser.uid, email: fbUser.email || '' });
          const fallbackUserData: User = {
            id: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || (isAdminUser ? 'TravelWise Admin' : 'Traveler'),
            email: fbUser.email || '',
            role: isAdminUser ? 'admin' : 'user',
            created_at: new Date().toISOString(),
          };
          if (isMounted) {
            setUser(fallbackUserData);
            apiAuth.syncUser(fallbackUserData).catch(() => {});
          }
        }
      } else {
        // Fallback to local server session if Firebase user is not active
        const token = getStoredToken();
        if (token) {
          try {
            const res = await apiAuth.getMe();
            if (isMounted) {
              const isAdm = checkIsAdmin(res.user);
              setUser({ ...res.user, role: isAdm ? 'admin' : (res.user.role || 'user') });
              setPreferences(res.preferences);
            }
          } catch {
            if (isMounted) {
              setUser(null);
              setPreferences(null);
            }
          }
        } else if (!auth.currentUser) {
          if (isMounted) {
            setUser(null);
            setPreferences(null);
          }
        }
      }
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      // 1. Authenticate with Firebase Email/Password
      const userCredential = await signInWithEmailAndPassword(auth, email, pass);
      const fbUser = userCredential.user;
      const token = await fbUser.getIdToken();
      setStoredToken(token);

      // 2. Fetch or initialize profile
      const isAdminUser = checkIsAdmin({ id: fbUser.uid, email: fbUser.email || email });
      const userDocRef = doc(db, 'users', fbUser.uid);
      const userSnap = await getDoc(userDocRef);
      const uData: User = userSnap.exists()
        ? {
            ...(userSnap.data() as User),
            role: isAdminUser ? 'admin' : ((userSnap.data() as User).role === 'admin' ? 'admin' : 'user'),
          }
        : {
            id: fbUser.uid,
            name: fbUser.displayName || email.split('@')[0] || (isAdminUser ? 'TravelWise Admin' : 'Traveler'),
            email: fbUser.email || email,
            role: isAdminUser ? 'admin' : 'user',
            created_at: new Date().toISOString(),
          };

      // Ensure Firestore document reflects admin role if user is admin
      if (isAdminUser && uData.role !== 'admin') {
        uData.role = 'admin';
        await setDoc(userDocRef, { role: 'admin' }, { merge: true }).catch(() => {});
      }

      // Sync to backend DB
      apiAuth.syncUser(uData).catch(() => {});

      setUser(uData);
    } catch (err: any) {
      console.warn('Firebase login attempt failed or offline, falling back to local api:', err);
      try {
        const res = await apiAuth.login({ email, password: pass });
        setStoredToken(res.token);
        const isAdm = checkIsAdmin(res.user);
        const loggedUser = { ...res.user, role: isAdm ? 'admin' : (res.user.role || 'user') };
        setUser(loggedUser);
        setPreferences(res.preferences);
      } catch (fallbackErr: any) {
        throw new Error(err.message || fallbackErr.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, pass: string) => {
    setIsLoading(true);
    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const fbUser = userCredential.user;

      if (name && auth.currentUser) {
        await firebaseUpdateProfile(auth.currentUser, { displayName: name }).catch(() => {});
      }

      const token = await fbUser.getIdToken();
      setStoredToken(token);

      const isAdminUser = checkIsAdmin({ id: fbUser.uid, email });
      const newUser: User = {
        id: fbUser.uid,
        name: name.trim() || email.split('@')[0] || (isAdminUser ? 'TravelWise Admin' : 'Traveler'),
        email: email,
        profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        role: isAdminUser ? 'admin' : 'user',
        created_at: new Date().toISOString(),
      };

      const defaultPreferences: UserPreferences = {
        id: `pref-${fbUser.uid}`,
        user_id: fbUser.uid,
        travel_style: ['Adventure', 'Cultural'],
        preferred_activities: ['Historical Sites', 'Photography'],
        food_preferences: ['Local Cuisine'],
        accommodation_preference: 'Hotel',
        transportation_preference: 'Mixed',
        preferred_budget: 50000,
        preferred_destinations: ['Goa', 'Jaipur', 'Kerala', 'Manali'],
      };

      // Save user to Firestore
      try {
        await setDoc(doc(db, 'users', fbUser.uid), newUser, { merge: true });
      } catch (dbErr) {
        console.warn('Could not save user document to Firestore:', dbErr);
      }

      // Sync to backend DB so admin and analytics have the registered user
      try {
        await apiAuth.syncUser(newUser);
      } catch (syncErr) {
        console.warn('Could not sync user to backend:', syncErr);
      }

      setUser(newUser);
      setPreferences(defaultPreferences);
    } catch (err: any) {
      console.warn('Firebase registration error, falling back to local register:', err);
      try {
        const res = await apiAuth.register({ name, email, password: pass });
        if (res && res.token) {
          setStoredToken(res.token);
          const isAdm = checkIsAdmin(res.user);
          setUser({ ...res.user, role: isAdm ? 'admin' : (res.user.role || 'user') });
          setPreferences(res.preferences);
        }
      } catch (backendErr: any) {
        throw new Error(err.message || backendErr.message || 'Signup failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async (role: 'user' | 'admin' = 'user') => {
    setIsLoading(true);
    try {
      const demoEmail = role === 'admin' ? 'admin@travelwise.ai' : 'demo@travelwise.ai';
      const demoPass = 'demo12345';
      try {
        await signInWithEmailAndPassword(auth, demoEmail, demoPass);
      } catch {
        // Fallback demo API
        const res = await apiAuth.demoLogin(role);
        setStoredToken(res.token);
        setUser(res.user);
        setPreferences(res.preferences);
      }
    } catch {
      const fallbackUser: User = {
        id: `demo-${role}-${Date.now()}`,
        name: role === 'admin' ? 'TravelWise Admin' : 'Aarav Sharma',
        email: role === 'admin' ? 'admin@travelwise.ai' : 'aarav.sharma@example.com',
        profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        role,
        created_at: new Date().toISOString(),
      };
      setUser(fallbackUser);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    removeStoredToken();
    localStorage.removeItem('travel_wise_active_trip_id');
    setUser(null);
    setPreferences(null);
    signOut(auth).catch(() => {});
    apiAuth.logout().catch(() => {});
  };

  const updateProfile = async (data: { name?: string; profile_image?: string }) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);

      if (auth.currentUser) {
        await firebaseUpdateProfile(auth.currentUser, {
          displayName: data.name || auth.currentUser.displayName,
          photoURL: data.profile_image || auth.currentUser.photoURL,
        }).catch(() => {});

        try {
          await setDoc(doc(db, 'users', auth.currentUser.uid), updated, { merge: true });
        } catch (e) {
          console.warn('Could not sync updated profile to Firestore:', e);
        }
      }
    }
  };

  const updatePreferences = async (data: Partial<UserPreferences>) => {
    if (preferences) {
      const updated = { ...preferences, ...data };
      setPreferences(updated);
      try {
        if (auth.currentUser) {
          await setDoc(doc(db, 'user_preferences', auth.currentUser.uid), updated, { merge: true });
        }
      } catch (e) {
        console.warn('Could not sync preferences to Firestore:', e);
      }
    }
  };

  const refreshUserData = async () => {
    if (auth.currentUser) {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        setUser(userSnap.data() as User);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        signup: register,
        demoLogin,
        logout,
        updateProfile,
        updatePreferences,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
