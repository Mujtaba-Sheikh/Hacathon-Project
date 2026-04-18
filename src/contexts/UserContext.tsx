import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  location: string;
  roles: string[];
  skills: string[];
  interests: string[];
  trustScore: number;
  contributions: number;
  badges: string[];
  avatarUrl?: string;
  createdAt: string;
}

interface UserContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  setProfile: (profile: UserProfile) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged();
    return () => unsubscribeAuth();
  }, []);

  function onAuthStateChanged() {
    return auth.onAuthStateChanged(async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Real-time profile listener
        const unsubscribeProfile = onSnapshot(doc(db, 'users', firebaseUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setProfileState(docSnap.data() as UserProfile);
          } else {
            setProfileState(null);
          }
          setLoading(false);
        });
        return unsubscribeProfile;
      } else {
        setProfileState(null);
        setLoading(false);
      }
    });
  }

  const setProfile = async (newProfile: UserProfile) => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid), newProfile);
  };

  return (
    <UserContext.Provider value={{ user, profile, loading, setProfile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
