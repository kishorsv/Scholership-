import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  auth, 
  googleProvider, 
  db,
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '../firebase';
import { UserData } from '../types';
import { UserProfile } from '../utils/eligibilityEngine';

interface AuthContextType {
  currentUser: any | null;
  userData: UserData | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (e: string, p: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profile: UserProfile) => Promise<void>;
  loginAsGuest: () => void;
  isGuest: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        setIsGuest(false);
        // Fetch or create user data in Firestore
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUserData(userDoc.data() as UserData);
          } else {
            const initialUserData: UserData = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || 'ScholarSetu User',
              photoURL: user.photoURL || null,
              role: user.email?.includes('admin') ? 'admin' : 'student',
              savedSchemeIds: [],
              applications: [],
              documents: []
            };
            await setDoc(userDocRef, initialUserData);
            setUserData(initialUserData);
          }
        } catch (err) {
          console.error('Error fetching user data from Firestore:', err);
        }
      } else {
        setCurrentUser(null);
        if (!isGuest) {
          setUserData(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isGuest]);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign In error:', error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const userDocRef = doc(db, 'users', cred.user.uid);
    const initialUserData: UserData = {
      uid: cred.user.uid,
      email: cred.user.email,
      displayName: name,
      photoURL: null,
      role: email.includes('admin') ? 'admin' : 'student',
      savedSchemeIds: [],
      applications: [],
      documents: []
    };
    await setDoc(userDocRef, initialUserData);
    setUserData(initialUserData);
  };

  const logout = async () => {
    if (isGuest) {
      setIsGuest(false);
      setUserData(null);
      setCurrentUser(null);
      return;
    }
    await firebaseSignOut(auth);
    setUserData(null);
  };

  const updateUserProfile = async (profile: UserProfile) => {
    if (!currentUser && !isGuest) return;
    const uid = currentUser ? currentUser.uid : 'guest-user';
    const updated = { ...userData, profile } as UserData;
    setUserData(updated);

    if (!isGuest && currentUser) {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, { profile });
    }
  };

  const loginAsGuest = () => {
    setIsGuest(true);
    const guestData: UserData = {
      uid: 'guest-user-123',
      email: 'guest@scholarsetu.ai',
      displayName: 'Guest Student',
      photoURL: null,
      role: 'student',
      savedSchemeIds: ['nsp-post-matric-sc', 'vidyasiri-kar'],
      applications: [
        { id: 'app-1', schemeId: 'nsp-post-matric-sc', schemeName: 'Post Matric Scholarship for SC Students', status: 'Preparing Documents', updatedAt: new Date().toISOString().split('T')[0] }
      ],
      documents: [
        { id: 'doc-1', name: 'Income Certificate', type: 'PDF', uploadedAt: '2026-09-10', status: 'Verified' }
      ],
      profile: {
        age: 20,
        state: 'Karnataka',
        category: 'SC',
        annualIncome: 180000,
        educationLevel: 'Undergraduate',
        marksPercentage: 78,
        gender: 'Female',
        isDisability: false
      }
    };
    setUserData(guestData);
    setCurrentUser({ uid: 'guest-user-123', email: 'guest@scholarsetu.ai', displayName: 'Guest Student' });
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      userData,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      logout,
      updateUserProfile,
      loginAsGuest,
      isGuest
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
