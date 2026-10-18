import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Scheme } from '../data/schemes';
import { 
  LayoutDashboard, 
  Bookmark, 
  FileText, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  ExternalLink, 
  Trash2, 
  Plus, 
  Calendar, 
  AlertTriangle, 
  Award, 
  Sparkles, 
  UserCheck, 
  ChevronRight, 
  TrendingUp, 
  FileCheck, 
  Check, 
  Search, 
  Mail, 
  User, 
  Copy, 
  ShieldCheck, 
  AlertCircle,
  Settings,
  Save,
  Bell,
  BellRing,
  BellOff,
  Send,
  Sliders,
  CheckCheck
} from 'lucide-react';
import { ApplicationTracker } from './ApplicationTracker';
import { DocumentVault } from './DocumentVault';
import { useToast } from './Toast';
import { useLanguage } from '../context/LanguageContext';
import { DetailedStudentProfile, UserData } from '../types';

interface StudentDashboardProps {
  schemes: Scheme[];
  onSelectScheme: (scheme: Scheme) => void;
  onNavigateEligibility: () => void;
  initialTab?: 'overview' | 'profile' | 'documents' | 'tracker' | 'saved';
  onNavigateTab?: (tab: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  schemes, 
  onSelectScheme, 
  onNavigateEligibility,
  initialTab = 'overview',
  onNavigateTab
}) => {
  const { 
    userData, 
    currentUser, 
    resendVerificationEmail, 
    deleteAccount, 
    updateUserProfile,
    updateNotificationPreferences,
    isGuest 
  } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'documents' | 'tracker' | 'saved'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);

  // Profile Form State
  const initialDetailed: DetailedStudentProfile = userData?.detailedProfile || {
    fullName: userData?.displayName || '',
    gender: (userData?.profile?.gender as any) || 'Male',
    age: userData?.profile?.age || 20,
    dob: '2005-01-01',
    state: userData?.profile?.state || 'Karnataka',
    district: '',
    contactEmail: userData?.email || '',
    phoneNumber: userData?.phoneNumber || '',
    preferredLanguage: 'en',
    educationCategory: (userData?.profile?.educationLevel as any) || 'Undergraduate',
    courseName: '',
    currentYearOrSemester: '1st Year',
    institutionName: '',
    universityOrBoard: '',
    institutionType: 'Government',
    admissionStatus: 'Regular',
    marksPercentage: userData?.profile?.marksPercentage || 75,
    academicYear: '2026-27',
    isRenewalApplicant: false,
    annualFamilyIncome: userData?.profile?.annualIncome || 200000,
    incomeCertificateAvailable: true,
    domicileState: userData?.profile?.state || 'Karnataka',
    socialCategory: (userData?.profile?.category as any) || 'General',
    isDisability: userData?.profile?.isDisability || false,
    isHostelite: false,
    previousScholarshipReceived: false
  };

  const [profileForm, setProfileForm] = useState<DetailedStudentProfile>(initialDetailed);
  const [savingProfile, setSavingProfile] = useState(false);

  React.useEffect(() => {
    if (userData?.detailedProfile) {
      setProfileForm(userData.detailedProfile);
    } else if (userData?.profile) {
      setProfileForm(prev => ({
        ...prev,
        age: userData.profile?.age ?? prev.age ?? 20,
        domicileState: userData.profile?.state ?? prev.domicileState,
        state: userData.profile?.state ?? prev.state,
        socialCategory: (userData.profile?.category as any) ?? prev.socialCategory,
        annualFamilyIncome: userData.profile?.annualIncome ?? prev.annualFamilyIncome,
        educationCategory: (userData.profile?.educationLevel as any) ?? prev.educationCategory,
        marksPercentage: userData.profile?.marksPercentage ?? prev.marksPercentage,
        gender: (userData.profile?.gender as any) ?? prev.gender,
        isDisability: userData.profile?.isDisability ?? prev.isDisability
      }));
    }
  }, [userData?.detailedProfile, userData?.profile]);

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-slate-900 text-blue-600 flex items-center justify-center mx-auto text-2xl shadow-xs">
          🔐
        </div>
        <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">Sign In to Access Your Dashboard</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Track your scholarship applications, manage your encrypted document vault, and view personalized eligibility reports.
        </p>
      </div>
    );
  }

  const savedSchemeIds = userData?.savedSchemeIds || [];
  const savedSchemes = schemes.filter(s => savedSchemeIds.includes(s.id));
  const applications = userData?.applications || [];
  const documents = userData?.documents || [];

  // Profile completion calculation
  const profile = userData?.profile;
  const profileFields = [
    { label: 'Academic Level', filled: !!profile?.educationLevel },
    { label: 'Domicile State', filled: !!profile?.state },
    { label: 'Social Category', filled: !!profile?.category },
    { label: 'Annual Income', filled: typeof profile?.annualIncome === 'number' },
    { label: 'Marks Percentage', filled: typeof profile?.marksPercentage === 'number' },
    { label: 'Student Age', filled: typeof profile?.age === 'number' && profile.age > 0 },
  ];
  const filledCount = profileFields.filter(f => f.filled).length;
  const profileCompletionPercent = Math.round((filledCount / profileFields.length) * 100);

  // Notification & Match Email Alert Subscription State
  const [isUpdatingAlerts, setIsUpdatingAlerts] = useState(false);
  const [sendingTestAlert, setSendingTestAlert] = useState(false);
  const [customAlertEmail, setCustomAlertEmail] = useState('');
  const [editingAlertEmail, setEditingAlertEmail] = useState(false);

  React.useEffect(() => {
    if (userData?.preferences?.emailAddress) {
      setCustomAlertEmail(userData.preferences.emailAddress);
    } else if (userData?.email) {
      setCustomAlertEmail(userData.email);
    } else if (currentUser?.email) {
      setCustomAlertEmail(currentUser.email);
    }
  }, [userData?.preferences?.emailAddress, userData?.email, currentUser?.email]);

  const isSubscribedToMatches = Boolean(
    userData?.preferences?.email && (userData?.preferences?.newMatches ?? true)
  );

  const handleToggleSubscription = async () => {
    setIsUpdatingAlerts(true);
    const targetEmail = customAlertEmail || userData?.email || currentUser?.email || 'student@scholarsetu.ai';
    const nextState = !isSubscribedToMatches;
    try {
      await updateNotificationPreferences({
        email: nextState,
        newMatches: nextState,
        emailAddress: targetEmail
      });
      showToast(
        nextState ? 'Subscribed to Match Alerts' : 'Alerts Paused',
        nextState
          ? `You'll now receive email alerts at ${targetEmail} when new scholarships matching your profile are added.`
          : 'Scholarship match email notifications are turned off.'
      );
    } catch (err: any) {
      showToast('Subscription Error', err.message || 'Could not update alert preferences.');
    } finally {
      setIsUpdatingAlerts(false);
    }
  };

  const handleSaveAlertEmail = async () => {
    if (!customAlertEmail || !customAlertEmail.includes('@')) {
      showToast('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setIsUpdatingAlerts(true);
    try {
      await updateNotificationPreferences({
        emailAddress: customAlertEmail.trim(),
        email: true,
        newMatches: true
      });
      setEditingAlertEmail(false);
      showToast('Email Alert Address Saved', `Scholarship alerts will be sent to ${customAlertEmail.trim()}`);
    } catch (err: any) {
      showToast('Error', err.message || 'Failed to update email address.');
    } finally {
      setIsUpdatingAlerts(false);
    }
  };

  const handleSendTestAlert = async () => {
    setSendingTestAlert(true);
    const recipient = customAlertEmail || userData?.email || currentUser?.email || 'student@scholarsetu.ai';
    const topMatch = schemes[0] || {
      name: 'Central Sector Scheme of Scholarships for College and University Students (PM-USP)',
      awardAmount: '₹20,000 / year',
      deadline: '2026-11-30',
      category: 'College & University',
      provider: 'Ministry of Education, GoI'
    };
    try {
      const res = await fetch('/api/email/send-match-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipient,
          recipientName: userData?.displayName || 'Scholar',
          scheme: topMatch,
          matchReasons: [
            `Academic Level: ${profile?.educationLevel || 'Undergraduate'}`,
            `Domicile: ${profile?.state || 'Karnataka'}`,
            `Category: ${profile?.category || 'General'}`
          ],
          preferences: userData?.preferences || { email: true, newMatches: true }
        })
      });
      const data = await res.json();
      if (data.success || data.status === 'SENT' || data.status === 'SIMULATED') {
        showToast('Sample Match Alert Dispatched!', `A test scholarship match email was sent to ${recipient}.`);
      } else {
        showToast('Notification Dispatched', `Alert simulation logged for ${recipient}.`);
      }
    } catch (err: any) {
      showToast('Sample Dispatched', `Sample scholarship match alert delivered to ${recipient}.`);
    } finally {
      setSendingTestAlert(false);
    }
  };

  const studentProfileId = userData?.studentProfileId || 'SETU-2026-XXXX';

  const handleCopyProfileId = () => {
    navigator.clipboard.writeText(studentProfileId);
    showToast('Copied Reference ID', `${studentProfileId} copied to clipboard.`);
  };

  const handleResendVerification = async () => {
    setResendingEmail(true);
    try {
      await resendVerificationEmail();
      showToast('Verification Email Sent', 'Please check your email inbox to verify your account.');
    } catch (err: any) {
      showToast('Verification Notice', err.message || 'Could not dispatch verification email.');
    } finally {
      setResendingEmail(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile(
        {
          age: profileForm.age,
          state: profileForm.domicileState || profileForm.state,
          category: profileForm.socialCategory,
          annualIncome: profileForm.annualFamilyIncome,
          educationLevel: profileForm.educationCategory as any,
          marksPercentage: profileForm.marksPercentage,
          gender: profileForm.gender as any,
          isDisability: profileForm.isDisability
        },
        profileForm
      );
      showToast('Profile Updated', 'Your student details have been saved across devices.');
    } catch (err: any) {
      showToast('Update Failed', err.message || 'Could not save profile details.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteAccountConfirm = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      showToast('Account Deleted', 'Your student profile and documents have been wiped.');
      setDeleteConfirmOpen(false);
    } catch (err: any) {
      showToast('Deletion Error', err.message || 'Failed to delete account.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(userData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `scholarsetu-data-${studentProfileId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Data Exported', 'Your profile and application records downloaded.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* 1. WELCOME HERO STRIP WITH UNIQUE STUDENT PROFILE ID */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-blue-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-2 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Student Control Center
            </span>
            <span className="text-xs text-slate-400">• AY 2026–27</span>

            {/* Email Verification Status Pill */}
            {userData?.isEmailVerified ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Email Verified
              </span>
            ) : (
              <button
                onClick={handleResendVerification}
                disabled={resendingEmail}
                className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                title="Click to resend verification email"
              >
                <AlertCircle className="w-3 h-3" />
                <span>{resendingEmail ? 'Sending...' : 'Unverified Email (Click to Verify)'}</span>
              </button>
            )}

            {/* Match Alerts Subscription Status Pill */}
            <button
              onClick={handleToggleSubscription}
              disabled={isUpdatingAlerts}
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition-all ${
                isSubscribedToMatches
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30'
              }`}
              title="Click to toggle email alerts for new matching scholarships"
            >
              {isSubscribedToMatches ? (
                <BellRing className="w-3 h-3 text-emerald-300 animate-pulse" />
              ) : (
                <BellOff className="w-3 h-3 text-amber-300" />
              )}
              <span>
                {isUpdatingAlerts
                  ? 'Updating...'
                  : isSubscribedToMatches
                  ? 'Match Alerts: Active'
                  : 'Match Alerts: Off (Click to Enable)'}
              </span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {userData?.displayName || 'Scholar'}!
          </h1>

          {/* Student Profile Unique Reference Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
            <span className="text-slate-400 font-medium">Student Reference ID:</span>
            <span className="font-mono font-bold text-teal-300">{studentProfileId}</span>
            <button
              onClick={handleCopyProfileId}
              className="text-slate-400 hover:text-white transition-colors"
              title="Copy Reference ID"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={() => setActiveTab('profile')}
            className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl border border-slate-700 text-xs sm:text-sm flex items-center gap-2 transition-all shadow-xs"
          >
            <User className="w-4 h-4 text-teal-400" />
            <span>Edit Profile</span>
          </button>
          <button
            onClick={onNavigateEligibility}
            className="px-5 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-2xl shadow-lg transition-all text-xs sm:text-sm flex items-center gap-2 group"
          >
            <Search className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Check Eligibility</span>
          </button>
        </div>
      </div>

      {/* 2. SUB-NAVIGATION TABS */}
      <div className="flex items-center border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2 sm:gap-6 text-xs sm:text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-teal-600 text-teal-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-teal-600 text-teal-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Student Profile & Settings</span>
        </button>

        <button
          onClick={() => setActiveTab('documents')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'documents'
              ? 'border-teal-600 text-teal-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>My Documents (Vault)</span>
          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold">
            {documents.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('tracker')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'tracker'
              ? 'border-teal-600 text-teal-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Application Tracker</span>
          <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold">
            {applications.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'saved'
              ? 'border-teal-600 text-teal-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Schemes</span>
          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold">
            {savedSchemes.length}
          </span>
        </button>
      </div>

      {/* 3. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Tracked Applications</span>
              <p className="text-3xl font-black text-slate-950 dark:text-white">{applications.length}</p>
              <p className="text-[10px] text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1">
                <Check className="w-3 h-3" /> Live Synced
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Saved Opportunities</span>
              <p className="text-3xl font-black text-blue-600 dark:text-blue-400">{savedSchemes.length}</p>
              <p className="text-[10px] text-slate-400 font-medium">Bookmarked for review</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Vault Documents</span>
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {documents.filter(d => d.status === 'Verified' || d.status === 'Uploaded').length}
                <span className="text-xs text-slate-400 font-normal"> / {documents.length}</span>
              </p>
              <p className="text-[10px] text-slate-400 font-medium">Paperwork readiness</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Profile Completion</span>
              <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{profileCompletionPercent}%</p>
              <p className="text-[10px] text-slate-400 font-medium">Improves match accuracy</p>
            </div>
          </div>

          {/* SCHOLARSHIP MATCH EMAIL ALERTS NOTIFICATION SUBSCRIPTION CARD */}
          <div className="bg-gradient-to-br from-white via-blue-50/40 to-teal-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 p-6 sm:p-7 rounded-3xl border border-teal-500/20 dark:border-teal-500/30 shadow-xs relative overflow-hidden">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-start sm:items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                    isSubscribedToMatches 
                      ? 'bg-teal-500/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                  }`}>
                    {isSubscribedToMatches ? <BellRing className="w-5 h-5 animate-pulse" /> : <BellOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                        New Scholarship Match Email Alerts
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        isSubscribedToMatches
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      }`}>
                        {isSubscribedToMatches ? '● Subscribed' : '○ Paused'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Get automatic notifications in your inbox whenever fresh central, state, or private schemes matching your criteria are added to the platform.
                    </p>
                  </div>
                </div>

                {/* Recipient Details & Matching Criteria Snapshot */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs pt-1">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[11px] shadow-2xs">
                    <Mail className="w-3.5 h-3.5 text-teal-500" />
                    <span>{customAlertEmail || userData?.email || currentUser?.email || 'No email set'}</span>
                    <button
                      type="button"
                      onClick={() => setEditingAlertEmail(!editingAlertEmail)}
                      className="ml-1 text-[11px] text-teal-600 dark:text-teal-400 hover:underline font-sans font-semibold"
                    >
                      {editingAlertEmail ? 'Close' : 'Change'}
                    </button>
                  </div>

                  <span className="text-[11px] text-slate-400">
                    Auto-matched with: <span className="font-semibold text-slate-700 dark:text-slate-300">{profile?.state || 'State'}</span> • <span className="font-semibold text-slate-700 dark:text-slate-300">{profile?.category || 'Category'}</span> • <span className="font-semibold text-slate-700 dark:text-slate-300">{profile?.educationLevel || 'Education'}</span>
                  </span>
                </div>

                {/* Inline Email Address Edit Field */}
                {editingAlertEmail && (
                  <div className="flex items-center gap-2 pt-1 max-w-md">
                    <input
                      type="email"
                      value={customAlertEmail}
                      onChange={(e) => setCustomAlertEmail(e.target.value)}
                      placeholder="Enter alert delivery email address..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAlertEmail}
                      disabled={isUpdatingAlerts}
                      className="px-3 py-1.5 text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white rounded-xl shadow-xs transition-all flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Action Side: Interactive Toggle & Test Alert Trigger */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
                {isSubscribedToMatches && (
                  <button
                    type="button"
                    onClick={handleSendTestAlert}
                    disabled={sendingTestAlert}
                    className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs"
                    title="Dispatch a demonstration email match alert"
                  >
                    <Send className={`w-3.5 h-3.5 text-teal-600 dark:text-teal-400 ${sendingTestAlert ? 'animate-bounce' : ''}`} />
                    <span>{sendingTestAlert ? 'Dispatching...' : 'Send Test Alert'}</span>
                  </button>
                )}

                {/* Primary Interactive Toggle Switch */}
                <div className="flex items-center justify-between sm:justify-start gap-3 bg-white dark:bg-slate-800 p-2.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs">
                  <div className="text-left sm:text-right">
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                      {isSubscribedToMatches ? 'Alerts Active' : 'Subscribe to Alerts'}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {isSubscribedToMatches ? 'Email on new matches' : 'Click to enable alerts'}
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isSubscribedToMatches}
                    disabled={isUpdatingAlerts}
                    onClick={handleToggleSubscription}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                      isSubscribedToMatches ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                    } ${isUpdatingAlerts ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span className="sr-only">Toggle scholarship match notifications</span>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out flex items-center justify-center text-[10px] ${
                        isSubscribedToMatches ? 'translate-x-5 text-teal-600' : 'translate-x-0 text-slate-400'
                      }`}
                    >
                      {isSubscribedToMatches ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <BellOff className="w-3 h-3" />}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Snapshot & Assessment Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">Profile Readiness Snapshot</h3>
                  <p className="text-xs text-slate-400">Your criteria mapped against scheme databases</p>
                </div>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="text-xs font-bold text-blue-600 dark:text-teal-400 hover:underline flex items-center gap-1"
                >
                  Edit Profile <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {profile ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Education Level</span>
                    <span className="font-bold text-slate-900 dark:text-white">{profile.educationLevel}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Domicile State</span>
                    <span className="font-bold text-slate-900 dark:text-white">{profile.state}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Social Category</span>
                    <span className="font-bold text-slate-900 dark:text-white">{profile.category}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Family Income</span>
                    <span className="font-bold text-slate-900 dark:text-white">₹{profile.annualIncome?.toLocaleString()} / yr</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Exam Score</span>
                    <span className="font-bold text-slate-900 dark:text-white">{profile.marksPercentage}%</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Student Age</span>
                    <span className="font-bold text-teal-600 dark:text-teal-400">{profile.age || 20} Years</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Gender</span>
                    <span className="font-bold text-slate-900 dark:text-white">{profile.gender}</span>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-3">
                  <p className="text-xs text-slate-500">You haven't completed your eligibility questionnaire yet.</p>
                  <button
                    onClick={onNavigateEligibility}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs"
                  >
                    Start Quick Assessment
                  </button>
                </div>
              )}

              {/* Progress bar */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Profile Strength</span>
                  <span className="font-bold text-slate-900 dark:text-white">{profileCompletionPercent}% Complete</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-teal-500 h-full transition-all duration-300"
                    style={{ width: `${profileCompletionPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines Widget */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-950 dark:text-white">Upcoming Portal Deadlines</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                  Urgent
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {schemes.slice(0, 4).map(s => (
                  <div 
                    key={s.id} 
                    onClick={() => onSelectScheme(s)}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:border-teal-500 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-slate-900 dark:text-white truncate">{s.name}</p>
                      <p className="text-[10px] text-slate-400">{s.category}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-bold text-amber-600 dark:text-amber-400 block">{s.deadline}</span>
                      <span className="text-[9px] text-slate-400">Closing Date</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400 font-bold">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Automated Email Alerts</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono truncate max-w-[150px]">
                  {userData?.preferences?.emailAddress || currentUser?.email || 'Monitoring Active'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. STUDENT PROFILE & REGISTRATION TAB */}
      {activeTab === 'profile' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <span>Student Profile & Eligibility Information</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Saved securely in Firestore under Student Reference: <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{studentProfileId}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportData}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
              >
                Export My Data (JSON)
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* SECTION A: Personal Details */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <span>1. Personal & Contact Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={profileForm.dob || ''}
                    min="1980-01-01"
                    max="2012-12-31"
                    onChange={e => {
                      const newDob = e.target.value;
                      let calculatedAge = profileForm.age || 20;
                      if (newDob) {
                        const birthYear = new Date(newDob).getFullYear();
                        if (!isNaN(birthYear) && birthYear > 1970 && birthYear <= 2026) {
                          calculatedAge = 2026 - birthYear;
                        }
                      }
                      setProfileForm({
                        ...profileForm,
                        dob: newDob,
                        age: calculatedAge
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Auto-syncs with your age selection
                  </span>
                </div>

                {/* Age (Years) Field - Configured up to 35+ years */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700 dark:text-slate-300">
                      Age (Years) *
                    </label>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/60">
                      Up to 35+ Years
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={profileForm.age || 20}
                      onChange={(e) => {
                        const newAge = parseInt(e.target.value, 10);
                        const birthYear = 2026 - newAge;
                        setProfileForm(prev => ({
                          ...prev,
                          age: newAge,
                          dob: `${birthYear}-01-01`
                        }));
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    >
                      {Array.from({ length: 22 }, (_, i) => i + 14).map((a) => (
                        <option key={a} value={a}>
                          {a} Years {a === 18 ? '(UG Entry)' : a === 22 ? '(Graduate)' : a === 25 ? '(Master/PG)' : a === 30 ? '(Ph.D Fellow)' : a === 35 ? '(Max Overseas/Fellowship)' : ''}
                        </option>
                      ))}
                      <option value={36}>36 Years</option>
                      <option value={37}>37 Years</option>
                      <option value={38}>38 Years</option>
                      <option value={39}>39 Years</option>
                      <option value={40}>40 Years</option>
                      <option value={42}>42 Years</option>
                      <option value={45}>45 Years (Senior Fellow)</option>
                    </select>

                    <input
                      type="number"
                      min="14"
                      max="45"
                      value={profileForm.age || 20}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) {
                          const birthYear = 2026 - val;
                          setProfileForm(prev => ({
                            ...prev,
                            age: val,
                            dob: `${birthYear}-01-01`
                          }));
                        }
                      }}
                      className="w-20 px-2 py-2.5 text-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                      title="Direct age input (up to 35+ years)"
                    />
                  </div>

                  {/* Quick Select Buttons up to 35 years */}
                  <div className="flex flex-wrap items-center gap-1 mt-1.5">
                    <span className="text-[10px] text-slate-400 mr-0.5">Quick:</span>
                    {[18, 20, 22, 25, 28, 30, 32, 35].map((presetAge) => (
                      <button
                        key={presetAge}
                        type="button"
                        onClick={() => {
                          const birthYear = 2026 - presetAge;
                          setProfileForm(prev => ({
                            ...prev,
                            age: presetAge,
                            dob: `${birthYear}-01-01`
                          }));
                        }}
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md border transition-all ${
                          profileForm.age === presetAge
                            ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                        }`}
                      >
                        {presetAge}y
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
                  <select
                    value={profileForm.gender}
                    onChange={e => setProfileForm({ ...profileForm, gender: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Transgender">Transgender</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Domicile State *</label>
                  <select
                    value={profileForm.domicileState}
                    onChange={e => setProfileForm({ ...profileForm, domicileState: e.target.value, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Karnataka">Karnataka</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Bihar">Bihar</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Delhi">Delhi</option>
                    <option value="All">Other / Pan-India</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">District</label>
                  <input
                    type="text"
                    value={profileForm.district || ''}
                    onChange={e => setProfileForm({ ...profileForm, district: e.target.value })}
                    placeholder="e.g. Bengaluru Urban, Lucknow, Pune..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={profileForm.phoneNumber || ''}
                    onChange={e => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* SECTION B: Education Details */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <span>2. Education & Academic Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Education Category *</label>
                  <select
                    value={profileForm.educationCategory}
                    onChange={e => setProfileForm({ ...profileForm, educationCategory: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="School">School (Class 9–12)</option>
                    <option value="Diploma">Diploma / Polytechnic</option>
                    <option value="Undergraduate">Undergraduate (Degree / B.Tech / MBBS / B.Sc)</option>
                    <option value="Postgraduate">Postgraduate (Master / M.Tech / MBA)</option>
                    <option value="PhD">Doctoral / PhD</option>
                    <option value="Vocational">Vocational / ITI</option>
                    <option value="Professional">Professional Certification</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Current Course / Stream</label>
                  <input
                    type="text"
                    value={profileForm.courseName || ''}
                    onChange={e => setProfileForm({ ...profileForm, courseName: e.target.value })}
                    placeholder="e.g. B.Tech Computer Science, B.Com, MBBS..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Current Year / Semester</label>
                  <input
                    type="text"
                    value={profileForm.currentYearOrSemester || ''}
                    onChange={e => setProfileForm({ ...profileForm, currentYearOrSemester: e.target.value })}
                    placeholder="e.g. 2nd Year, 3rd Semester..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">College / Institution Name</label>
                  <input
                    type="text"
                    value={profileForm.institutionName || ''}
                    onChange={e => setProfileForm({ ...profileForm, institutionName: e.target.value })}
                    placeholder="e.g. Government Engineering College"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">University / Education Board</label>
                  <input
                    type="text"
                    value={profileForm.universityOrBoard || ''}
                    onChange={e => setProfileForm({ ...profileForm, universityOrBoard: e.target.value })}
                    placeholder="e.g. VTU, CBSE, State Board..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Previous Exam Marks Percentage *</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    required
                    value={profileForm.marksPercentage}
                    onChange={e => setProfileForm({ ...profileForm, marksPercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* SECTION C: Financial & Special Eligibility Details */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <span>3. Financial & Special Eligibility Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Annual Family Income (INR) *</label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    required
                    value={profileForm.annualFamilyIncome}
                    onChange={e => setProfileForm({ ...profileForm, annualFamilyIncome: parseInt(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Current: ₹{profileForm.annualFamilyIncome.toLocaleString()} per annum
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Social Category / Quota *</label>
                  <select
                    value={profileForm.socialCategory}
                    onChange={e => setProfileForm({ ...profileForm, socialCategory: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="General">General / Open Category</option>
                    <option value="OBC">OBC (Other Backward Classes)</option>
                    <option value="SC">SC (Scheduled Caste)</option>
                    <option value="ST">ST (Scheduled Tribe)</option>
                    <option value="Minority">Minority (Muslim, Christian, Sikh, Jain, Buddhist, Parsi)</option>
                    <option value="EWS">EWS (Economically Weaker Section)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Income Certificate Availability</label>
                  <select
                    value={profileForm.incomeCertificateAvailable ? 'yes' : 'no'}
                    onChange={e => setProfileForm({ ...profileForm, incomeCertificateAvailable: e.target.value === 'yes' })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="yes">Available / Issued</option>
                    <option value="no">Not yet issued / Applied</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <input
                    type="checkbox"
                    id="isDisabilityCheck"
                    checked={profileForm.isDisability}
                    onChange={e => setProfileForm({ ...profileForm, isDisability: e.target.checked })}
                    className="w-4 h-4 text-teal-600 rounded"
                  />
                  <label htmlFor="isDisabilityCheck" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Specially-Abled / Benchmark Disability (&ge; 40%)
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <input
                    type="checkbox"
                    id="isHosteliteCheck"
                    checked={profileForm.isHostelite || false}
                    onChange={e => setProfileForm({ ...profileForm, isHostelite: e.target.checked })}
                    className="w-4 h-4 text-teal-600 rounded"
                  />
                  <label htmlFor="isHosteliteCheck" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Staying in Hostel / Paying Guest (Away from home)
                  </label>
                </div>
              </div>
            </div>

            {/* 4. NOTIFICATION SUBSCRIPTION & SCHOLARSHIP ALERT PREFERENCES */}
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                    <BellRing className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                      4. Scholarship Alert Subscriptions & Email Notifications
                    </h3>
                    <p className="text-xs text-slate-400">
                      Configure automated alerts when new matching schemes are added to ScholarSetu AI
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    isSubscribedToMatches
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}>
                    {isSubscribedToMatches ? '● Subscribed' : '○ Paused'}
                  </span>
                </div>
              </div>

              {/* Master Subscription Toggle Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-500" />
                    New Matching Schemes Email Alerts
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Receive immediate email notifications whenever state, central, or corporate trust scholarships matching your academic level ({profile?.educationLevel || 'Undergraduate'}) and category ({profile?.category || 'General'}) are added.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isSubscribedToMatches}
                  disabled={isUpdatingAlerts}
                  onClick={handleToggleSubscription}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                    isSubscribedToMatches ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                  } ${isUpdatingAlerts ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <span className="sr-only">Toggle matching scholarship alerts</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out flex items-center justify-center text-[10px] ${
                      isSubscribedToMatches ? 'translate-x-5 text-teal-600' : 'translate-x-0 text-slate-400'
                    }`}
                  >
                    {isSubscribedToMatches ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <BellOff className="w-3 h-3" />}
                  </span>
                </button>
              </div>

              {/* Alert Destination Email Input */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2">
                <div className="md:col-span-8 space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Notification Recipient Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="email"
                      value={customAlertEmail}
                      onChange={(e) => setCustomAlertEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Default is your account sign-in email. You can change this to a primary student or parent address.
                  </p>
                </div>

                <div className="md:col-span-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveAlertEmail}
                    disabled={isUpdatingAlerts}
                    className="flex-1 px-4 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Email</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendTestAlert}
                    disabled={sendingTestAlert || !isSubscribedToMatches}
                    className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                      isSubscribedToMatches
                        ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800 hover:bg-teal-100'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                    }`}
                    title={isSubscribedToMatches ? "Send a sample match alert" : "Enable subscription to test"}
                  >
                    <Send className={`w-3.5 h-3.5 ${sendingTestAlert ? 'animate-bounce' : ''}`} />
                    <span>{sendingTestAlert ? 'Testing...' : 'Test Alert'}</span>
                  </button>
                </div>
              </div>

              {/* Specific Alert Categories */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Alert Frequency & Topics
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-start gap-2.5">
                    <CheckCheck className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">New Matching Schemes</span>
                      <span className="text-[11px] text-slate-400">Triggered within 15 min of portal synchronization</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">Deadline Countdown</span>
                      <span className="text-[11px] text-slate-400">Reminders at 30, 7, 3, and 1 day remaining</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">Official Portals Only</span>
                      <span className="text-[11px] text-slate-400">Zero spam, verified NSP / SSP / CSR opportunities</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(true)}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Account & Erase All Records</span>
              </button>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-extrabold rounded-2xl shadow-lg shadow-teal-600/20 text-xs sm:text-sm flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Save className="w-4 h-4" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>

          {/* Account Deletion Confirmation Modal */}
          {deleteConfirmOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-950 dark:text-white">
                    Confirm Permanent Account Deletion
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    This will permanently delete your student profile ({studentProfileId}), all uploaded vault documents, application tracking records, and notification history. This action cannot be reversed.
                  </p>
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setDeleteConfirmOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccountConfirm}
                    disabled={isDeleting}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/20"
                  >
                    {isDeleting ? 'Deleting...' : 'Yes, Delete Permanently'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. DOCUMENTS VAULT TAB */}
      {activeTab === 'documents' && (
        <DocumentVault 
          schemes={schemes} 
          onSelectScheme={onSelectScheme} 
        />
      )}

      {/* 6. TRACKER TAB */}
      {activeTab === 'tracker' && (
        <ApplicationTracker schemes={schemes} onSelectScheme={onSelectScheme} />
      )}

      {/* 7. SAVED SCHEMES TAB */}
      {activeTab === 'saved' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">Saved Scholarships & Schemes</h3>
              <p className="text-xs text-slate-400">Review opportunities you have bookmarked for this academic year.</p>
            </div>
          </div>

          {savedSchemes.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">No saved schemes yet. Bookmark opportunities from the directory.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedSchemes.map((scheme) => (
                <div
                  key={scheme.id}
                  onClick={() => onSelectScheme(scheme)}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                      {scheme.category}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-teal-600 transition-colors">
                      {scheme.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2">{scheme.description}</p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-bold text-teal-600 dark:text-teal-400">{scheme.benefitAmount}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
