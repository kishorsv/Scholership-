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
  Filter,
  Mail
} from 'lucide-react';
import { db, doc, updateDoc } from '../firebase';
import { ApplicationTracker } from './ApplicationTracker';
import { useToast } from './Toast';

interface StudentDashboardProps {
  schemes: Scheme[];
  onSelectScheme: (scheme: Scheme) => void;
  onNavigateEligibility: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  schemes, 
  onSelectScheme, 
  onNavigateEligibility 
}) => {
  const { userData, currentUser } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'tracker' | 'saved' | 'documents'>('overview');
  const [newDocName, setNewDocName] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-slate-900 text-blue-600 flex items-center justify-center mx-auto text-2xl shadow-xs">
          🔐
        </div>
        <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">Sign In to Access Your Dashboard</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Track your scholarship applications in Firestore, manage your document readiness checklist, and view personalized eligibility reports.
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
  ];
  const filledCount = profileFields.filter(f => f.filled).length;
  const profileCompletionPercent = Math.round((filledCount / profileFields.length) * 100);

  // Add document
  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;

    const newDoc = {
      id: 'doc-' + Date.now(),
      name: newDocName.trim(),
      type: 'PDF',
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'Pending Review' as const
    };

    const updated = [...documents, newDoc];
    try {
      const userRef = doc(db, 'users', userData!.uid);
      await updateDoc(userRef, { documents: updated });
      setNewDocName('');
      showToast('Document Added', `${newDoc.name} added to your readiness checklist.`);
    } catch (err) {
      console.error('Error adding document:', err);
    }
  };

  // Delete document
  const handleDeleteDocument = async (docId: string) => {
    const updated = documents.filter(d => d.id !== docId);
    try {
      const userRef = doc(db, 'users', userData!.uid);
      await updateDoc(userRef, { documents: updated });
      showToast('Document Removed', 'Removed from your checklist.', 'info');
    } catch (err) {
      console.error('Error deleting document:', err);
    }
  };

  // Toggle document status
  const handleToggleDocStatus = async (docId: string) => {
    const updated = documents.map(d => {
      if (d.id === docId) {
        return {
          ...d,
          status: (d.status === 'Verified' ? 'Pending Review' : 'Verified') as any
        };
      }
      return d;
    });

    try {
      const userRef = doc(db, 'users', userData!.uid);
      await updateDoc(userRef, { documents: updated });
      showToast('Status Updated', 'Document verification status saved.');
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* 1. WELCOME HERO STRIP */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-blue-800/40">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Student Control Center
            </span>
            <span className="text-xs text-slate-400">• Academic Year 2026–27</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {userData?.displayName || 'Scholar'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Let's find opportunities that move your future forward. Monitor your live applications, missing certificates, and verified opportunities.
          </p>
        </div>

        <button
          onClick={onNavigateEligibility}
          className="px-5 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-2xl shadow-lg transition-all text-xs sm:text-sm flex items-center gap-2 shrink-0 group"
        >
          <Search className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span>Check Eligibility</span>
        </button>
      </div>

      {/* 2. SUB-NAVIGATION TABS */}
      <div className="flex items-center border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2 sm:gap-6 text-xs sm:text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-blue-600 text-blue-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Overview & Metrics</span>
        </button>

        <button
          onClick={() => setActiveTab('tracker')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'tracker'
              ? 'border-blue-600 text-blue-600 dark:text-teal-400 font-bold'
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
              ? 'border-blue-600 text-blue-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Schemes</span>
          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold">
            {savedSchemes.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('documents')}
          className={`pb-3.5 px-2 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'documents'
              ? 'border-blue-600 text-blue-600 dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Document Checklist</span>
          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold">
            {documents.length}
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
                <Check className="w-3 h-3" /> Live Firestore Synced
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Saved Opportunities</span>
              <p className="text-3xl font-black text-blue-600 dark:text-blue-400">{savedSchemes.length}</p>
              <p className="text-[10px] text-slate-400 font-medium">Bookmarked for review</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Verified Documents</span>
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {documents.filter(d => d.status === 'Verified').length}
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

          {/* Profile Snapshot & Assessment Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">Profile Readiness Snapshot</h3>
                  <p className="text-xs text-slate-400">Your criteria mapped against scheme databases</p>
                </div>
                <button
                  onClick={onNavigateEligibility}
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
                {schemes.slice(0, 3).map(s => (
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

      {/* 4. TRACKER TAB */}
      {activeTab === 'tracker' && (
        <ApplicationTracker schemes={schemes} onSelectScheme={onSelectScheme} />
      )}

      {/* 5. SAVED SCHEMES TAB */}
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

      {/* 6. DOCUMENTS CHECKLIST TAB */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">Document Preparation Checklist</h3>
            <p className="text-xs text-slate-400">Keep track of which certificates and approvals you have verified.</p>
          </div>

          <form onSubmit={handleAddDocument} className="flex gap-3 bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <input
              type="text"
              value={newDocName}
              onChange={(e) => setNewDocName(e.target.value)}
              placeholder="e.g. Caste & Income Certificate (RD Number), College Bonafide, Fee Receipt..."
              className="flex-grow px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          </form>

          <div className="space-y-3">
            {documents.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                No documents added yet. Add items above to track your readiness.
              </div>
            ) : (
              documents.map(doc => (
                <div 
                  key={doc.id} 
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleDocStatus(doc.id)}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-colors ${
                        doc.status === 'Verified'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                      }`}
                    >
                      {doc.status === 'Verified' && <Check className="w-4 h-4" />}
                    </button>
                    <div>
                      <h4 className={`text-xs sm:text-sm font-bold ${doc.status === 'Verified' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {doc.name}
                      </h4>
                      <p className="text-[10px] text-slate-400">Added on {doc.uploadedAt}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      doc.status === 'Verified'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {doc.status}
                    </span>
                    <button 
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
};
