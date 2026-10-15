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
  sendEmailVerification,
  sendPasswordResetEmail,
  deleteUser,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc
} from '../firebase';
import { UserData, DocumentItem, ApplicationItem, DetailedStudentProfile, NotificationPreferences } from '../types';
import { UserProfile } from '../utils/eligibilityEngine';

import { ShieldCheck } from 'lucide-react';

interface AuthContextType {
  currentUser: any | null;
  userData: UserData | null;
  loading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (e: string, p: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profile: UserProfile, detailedProfile?: DetailedStudentProfile) => Promise<void>;
  updateDocuments: (docs: DocumentItem[]) => Promise<void>;
  updateApplications: (apps: ApplicationItem[]) => Promise<void>;
  toggleSaveScheme: (schemeId: string) => Promise<void>;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;
  loginAsGuest: () => void;
  requireAuth: (callback?: () => void) => boolean;
  isGuest: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Generate human-friendly reference e.g. SETU-2026-7K9A
function generateStudentId(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SETU-2026-${code}`;
}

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
            const data = userDoc.data() as UserData;
            // Ensure studentProfileId exists
            if (!data.studentProfileId) {
              const generatedId = generateStudentId();
              await updateDoc(userDocRef, { studentProfileId: generatedId });
              data.studentProfileId = generatedId;
            }
            data.isEmailVerified = user.emailVerified;
            setUserData(data);
          } else {
            const initialUserData: UserData = {
              uid: user.uid,
              studentProfileId: generateStudentId(),
              email: user.email,
              displayName: user.displayName || 'ScholarSetu User',
              photoURL: user.photoURL || null,
              role: user.email?.includes('admin') ? 'admin' : 'student',
              isEmailVerified: user.emailVerified,
              savedSchemeIds: [],
              applications: [],
              documents: [],
              accountCreatedAt: new Date().toISOString()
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
    
    // Attempt sending email verification
    try {
      if (cred.user) {
        await sendEmailVerification(cred.user);
      }
    } catch (verifErr) {
      console.warn('Could not dispatch verification email immediately:', verifErr);
    }

    const generatedId = generateStudentId();
    const userDocRef = doc(db, 'users', cred.user.uid);
    const initialUserData: UserData = {
      uid: cred.user.uid,
      studentProfileId: generatedId,
      email: cred.user.email,
      displayName: name,
      photoURL: null,
      role: email.includes('admin') ? 'admin' : 'student',
      isEmailVerified: false,
      savedSchemeIds: [],
      applications: [],
      documents: [],
      accountCreatedAt: new Date().toISOString()
    };
    await setDoc(userDocRef, initialUserData);
    setUserData(initialUserData);
  };

  const resetPassword = async (email: string) => {
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address for password recovery.');
    }
    await sendPasswordResetEmail(auth, email);
  };

  const resendVerificationEmail = async () => {
    if (!currentUser) throw new Error('No active user logged in.');
    await sendEmailVerification(currentUser);
  };

  const deleteAccount = async () => {
    if (isGuest) {
      setIsGuest(false);
      setUserData(null);
      setCurrentUser(null);
      return;
    }

    if (!currentUser) throw new Error('No user is currently signed in.');

    const uid = currentUser.uid;
    try {
      // 1. Delete Firestore user document
      const userRef = doc(db, 'users', uid);
      await deleteDoc(userRef);
    } catch (docErr) {
      console.warn('Could not delete user Firestore doc:', docErr);
    }

    // 2. Delete Firebase auth user
    await deleteUser(currentUser);
    setUserData(null);
    setCurrentUser(null);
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

  const updateUserProfile = async (profile: UserProfile, detailedProfile?: DetailedStudentProfile) => {
    if (!currentUser && !isGuest) return;
    const uid = currentUser ? currentUser.uid : 'guest-user';
    const updated = { 
      ...userData, 
      profile,
      ...(detailedProfile ? { detailedProfile } : {})
    } as UserData;
    setUserData(updated);

    if (!isGuest && currentUser) {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, { 
        profile,
        ...(detailedProfile ? { detailedProfile } : {})
      });
    }
  };

  const updateDocuments = async (newDocs: DocumentItem[]) => {
    if (!currentUser && !isGuest) return;
    const uid = currentUser ? currentUser.uid : 'guest-user';
    const updated = { ...userData, documents: newDocs } as UserData;
    setUserData(updated);

    if (!isGuest && currentUser) {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, { documents: newDocs });
    }
  };

  const updateApplications = async (newApps: ApplicationItem[]) => {
    if (!currentUser && !isGuest) return;
    const uid = currentUser ? currentUser.uid : 'guest-user';
    const updated = { ...userData, applications: newApps } as UserData;
    setUserData(updated);

    if (!isGuest && currentUser) {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, { applications: newApps });
    }
  };

  const toggleSaveScheme = async (schemeId: string) => {
    if (!currentUser && !isGuest) return;
    const currentSaved = userData?.savedSchemeIds || [];
    const newSaved = currentSaved.includes(schemeId)
      ? currentSaved.filter(id => id !== schemeId)
      : [...currentSaved, schemeId];

    const updated = { ...userData, savedSchemeIds: newSaved } as UserData;
    setUserData(updated);

    if (!isGuest && currentUser) {
      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, { savedSchemeIds: newSaved });
    }
  };

  const updateNotificationPreferences = async (prefs: Partial<NotificationPreferences>) => {
    if (!currentUser && !isGuest) return;
    const uid = currentUser ? currentUser.uid : 'guest-user';
    const defaultPrefs: NotificationPreferences = {
      inApp: true,
      email: true,
      browserPush: false,
      deadlineIntervals: [30, 7, 3, 1],
      newMatches: true,
      schemeUpdates: true,
      weeklyDigest: false,
      quietHoursEnabled: false,
      timeZone: 'Asia/Kolkata',
      emailAddress: userData?.email || currentUser?.email || ''
    };

    const mergedPrefs: NotificationPreferences = {
      ...(userData?.preferences || defaultPrefs),
      ...prefs
    };

    const updated = {
      ...userData,
      preferences: mergedPrefs
    } as UserData;
    setUserData(updated);

    if (!isGuest && currentUser) {
      try {
        const userDocRef = doc(db, 'users', uid);
        await updateDoc(userDocRef, { preferences: mergedPrefs });
      } catch (err) {
        console.error('Error updating notification preferences in Firestore:', err);
        throw err;
      }
    }
  };

  const loginAsGuest = () => {
    setIsGuest(true);
    const guestData: UserData = {
      uid: 'guest-user-123',
      studentProfileId: 'SETU-2026-DEMO',
      email: 'guest@scholarsetu.ai',
      displayName: 'Aarav Sharma (Demo Student)',
      photoURL: null,
      role: 'student',
      isEmailVerified: true,
      phoneNumber: '+91 98765 43210',
      accountCreatedAt: new Date().toISOString(),
      savedSchemeIds: ['nsp-post-matric-sc', 'vidyasiri-kar', 'reliance-ug-scholarship'],
      applications: [
        { 
          id: 'app-1', 
          schemeId: 'nsp-post-matric-sc', 
          schemeName: 'Post Matric Scholarship for SC Students', 
          status: 'Preparing Documents', 
          deadline: '2026-11-30',
          benefitAmount: 'Full Tuition Fee + Maintenance Allowance',
          applicationNumber: 'NSP-2026-KA-99120',
          updatedAt: new Date().toISOString().split('T')[0] 
        },
        { 
          id: 'app-2', 
          schemeId: 'vidyasiri-kar', 
          schemeName: "Vidhyasiri - Chief Minister's Food & Accommodation Scholarship", 
          status: 'Submitted Externally', 
          deadline: '2026-12-15',
          benefitAmount: '₹15,000/year Hostel Stipend',
          applicationNumber: 'SSP-2026-554109',
          updatedAt: new Date().toISOString().split('T')[0] 
        }
      ],
      documents: [
        { 
          id: 'doc-1', 
          name: 'Official Income Certificate 2026-27', 
          documentType: 'Income Certificate',
          fileType: 'PDF', 
          fileSize: 450200,
          uploadedAt: '2026-09-10', 
          expiryDate: '2027-03-31',
          status: 'Verified',
          notes: 'Issued by Tahsildar, Bengaluru Urban (RD Number: RD003847192)'
        },
        { 
          id: 'doc-2', 
          name: 'SC Caste Validity Certificate', 
          documentType: 'Caste Certificate',
          fileType: 'PDF', 
          fileSize: 612400,
          uploadedAt: '2026-08-15', 
          status: 'Verified',
          notes: 'Permanent Caste Certificate validated'
        },
        { 
          id: 'doc-3', 
          name: '12th Standard Board Marksheet', 
          documentType: 'Previous Academic Marksheet',
          fileType: 'PDF', 
          fileSize: 820100,
          uploadedAt: '2026-07-20', 
          status: 'Verified',
          notes: '82.4% in Karnataka Pre-University Board'
        },
        { 
          id: 'doc-4', 
          name: 'College Bonafide & Hostel Certificate', 
          documentType: 'Bonafide Certificate',
          fileType: 'PDF', 
          fileSize: 320000,
          uploadedAt: '2026-09-22', 
          status: 'Pending Review',
          notes: 'Signed by Principal for current 2nd year B.Sc'
        }
      ],
      profile: {
        age: 20,
        state: 'Karnataka',
        category: 'SC',
        annualIncome: 180000,
        educationLevel: 'Undergraduate',
        marksPercentage: 82,
        gender: 'Male',
        isDisability: false
      },
      detailedProfile: {
        fullName: 'Aarav Sharma',
        gender: 'Male',
        age: 20,
        dob: '2005-04-12',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        contactEmail: 'guest@scholarsetu.ai',
        phoneNumber: '+91 98765 43210',
        preferredLanguage: 'en',
        educationCategory: 'Undergraduate',
        courseName: 'Bachelor of Science (Computer Science)',
        currentYearOrSemester: '2nd Year (Semester 3)',
        institutionName: 'Government Science College, Bengaluru',
        universityOrBoard: 'Bangalore University',
        institutionType: 'Government',
        admissionStatus: 'Regular',
        marksPercentage: 82.4,
        academicYear: '2026-27',
        isRenewalApplicant: false,
        annualFamilyIncome: 180000,
        incomeCertificateAvailable: true,
        domicileState: 'Karnataka',
        socialCategory: 'SC',
        isDisability: false,
        isHostelite: true,
        previousScholarshipReceived: false
      },
      preferences: {
        inApp: true,
        email: true,
        browserPush: false,
        deadlineIntervals: [30, 7, 3, 1],
        newMatches: true,
        schemeUpdates: true,
        weeklyDigest: false,
        quietHoursEnabled: false,
        timeZone: 'Asia/Kolkata',
        emailAddress: 'guest@scholarsetu.ai'
      }
    };
    setUserData(guestData);
    setCurrentUser({ uid: 'guest-user-123', email: 'guest@scholarsetu.ai', displayName: 'Aarav Sharma' });
  };

  const isAuthenticated = Boolean(currentUser || isGuest);

  const requireAuth = (callback?: () => void): boolean => {
    if (isAuthenticated) {
      if (callback) callback();
      return true;
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      userData,
      loading,
      isAuthenticated,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      resetPassword,
      resendVerificationEmail,
      deleteAccount,
      logout,
      updateUserProfile,
      updateDocuments,
      updateApplications,
      toggleSaveScheme,
      updateNotificationPreferences,
      loginAsGuest,
      requireAuth,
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

export interface ProtectedRouteProps {
  children: React.ReactNode;
  onOpenAuth?: () => void;
  title?: string;
  subtitle?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  onOpenAuth,
  title = "Authentication Required",
  subtitle = "Please sign in or use quick demo mode to view this student vault & dashboard."
}) => {
  const { isAuthenticated, loading, loginAsGuest } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-14 h-14 bg-teal-50 dark:bg-teal-950/60 rounded-2xl flex items-center justify-center mx-auto text-teal-600 dark:text-teal-400 shadow-xs">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">{subtitle}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {onOpenAuth && (
            <button
              onClick={onOpenAuth}
              className="flex-1 py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              Sign In / Register
            </button>
          )}
          <button
            onClick={loginAsGuest}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs transition-all cursor-pointer"
          >
            Try Quick Demo
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
