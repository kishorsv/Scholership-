import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  CheckCircle2, 
  FileText, 
  ExternalLink, 
  Bookmark, 
  BookmarkCheck, 
  ShieldCheck,
  Building,
  Clock,
  Award,
  ChevronDown,
  PlusCircle,
  HelpCircle
} from 'lucide-react';
import { Scheme } from '../data/schemes';
import { useAuth } from '../context/AuthContext';
import { db, doc, updateDoc, setDoc } from '../firebase';
import { useToast } from './Toast';

interface SchemeDetailModalProps {
  scheme: Scheme | null;
  onClose: () => void;
}

export const SchemeDetailModal: React.FC<SchemeDetailModalProps> = ({ scheme, onClose }) => {
  const { userData, currentUser, isGuest } = useAuth();
  const { showToast } = useToast();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  if (!scheme) return null;

  const isSaved = userData?.savedSchemeIds?.includes(scheme.id);
  const isInTracker = userData?.applications?.some(a => a.schemeId === scheme.id);

  const toggleBookmark = async () => {
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in or use demo login to bookmark schemes.', 'info');
      return;
    }
    const currentSaved = userData?.savedSchemeIds || [];
    const updated = isSaved ? currentSaved.filter(id => id !== scheme.id) : [...currentSaved, scheme.id];
    
    try {
      const userRef = doc(db, 'users', userData!.uid);
      await updateDoc(userRef, { savedSchemeIds: updated });
      showToast(isSaved ? 'Bookmark Removed' : 'Scheme Saved', `${scheme.name} saved to bookmarks.`);
    } catch (err) {
      console.error('Error updating bookmarks:', err);
    }
  };

  const handleAddToTracker = async () => {
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in or use demo login to track applications.', 'info');
      return;
    }
    const currentApps = userData?.applications || [];
    if (isInTracker) {
      showToast('Already Tracked', 'This scheme is already in your application pipeline.', 'info');
      return;
    }

    const newApp = {
      id: 'app-' + Date.now(),
      schemeId: scheme.id,
      schemeName: scheme.name,
      category: scheme.category,
      status: 'Interested' as const,
      deadline: scheme.deadline,
      portalUrl: scheme.applicationUrl,
      benefitAmount: scheme.benefitAmount,
      checklist: (scheme.requiredDocuments || []).map((doc, idx) => ({
        id: `chk-${idx}`,
        task: `Prepare ${doc}`,
        completed: false
      })),
      updatedAt: new Date().toISOString().split('T')[0]
    };

    try {
      if (!isGuest && currentUser) {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', newApp.id);
        await setDoc(appDocRef, newApp);
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, { applications: [...currentApps, newApp] });
      }
      showToast('Added to Tracker', 'You can now monitor milestones on your Kanban tracker.');
    } catch (err) {
      console.error('Error adding application:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Strip */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Breadcrumb / metadata */}
          <div className="flex items-center gap-2 mb-3 text-xs">
            <span className="font-extrabold px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
              {scheme.category}
            </span>
            <span className="text-slate-400">• Official Verification: {scheme.verificationDate}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2 leading-snug">
            {scheme.name}
          </h2>
          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <Building className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>{scheme.department}</span>
          </p>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 space-y-7 max-h-[70vh] overflow-y-auto">
          
          {/* Benefits & Deadline Highlight Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/60">
              <span className="text-[10px] uppercase font-bold text-teal-800 dark:text-teal-300 block mb-1">
                Verified Assistance Amount
              </span>
              <p className="text-base font-extrabold text-slate-950 dark:text-white">
                {scheme.benefitAmount}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60">
              <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300 block mb-1">
                Application Deadline
              </span>
              <p className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span>{scheme.deadline}</span>
              </p>
            </div>
          </div>

          {/* Scheme Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Scheme Description & Objectives
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {scheme.description}
            </p>
          </div>

          {/* Structured Eligibility Criteria */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Structured Eligibility Criteria
            </h3>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl space-y-2.5 text-xs text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between py-1 border-b border-slate-200/80 dark:border-slate-700">
                <span className="text-slate-400 font-medium">Annual Family Income Cap</span>
                <span className="font-bold">₹{scheme.maxFamilyIncome.toLocaleString()} / year</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/80 dark:border-slate-700">
                <span className="text-slate-400 font-medium">Eligible Academic Levels</span>
                <span className="font-bold">{scheme.educationLevel.join(', ')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/80 dark:border-slate-700">
                <span className="text-slate-400 font-medium">Eligible Categories / Communities</span>
                <span className="font-bold">{scheme.eligibleCategories.join(', ')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/80 dark:border-slate-700">
                <span className="text-slate-400 font-medium">State Domicile Requirement</span>
                <span className="font-bold">{scheme.eligibleStates.join(', ')}</span>
              </div>
              {(scheme.minAge || scheme.maxAge) && (
                <div className="flex justify-between py-1 border-b border-slate-200/80 dark:border-slate-700">
                  <span className="text-slate-400 font-medium">Age Requirement</span>
                  <span className="font-bold">
                    {scheme.minAge && scheme.maxAge
                      ? `${scheme.minAge} to ${scheme.maxAge} Years`
                      : scheme.maxAge
                      ? `Up to ${scheme.maxAge} Years`
                      : `From ${scheme.minAge} Years`}
                  </span>
                </div>
              )}
              {scheme.minMarksPercentage && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">Minimum Examination Percentage</span>
                  <span className="font-bold">{scheme.minMarksPercentage}% Marks</span>
                </div>
              )}
            </div>
          </div>

          {/* Required Documents */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Required Documents Checklist
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {scheme.requiredDocuments.map((doc, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="font-medium">{doc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scheme FAQs */}
          {scheme.faqs && scheme.faqs.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Official Scheme FAQs
              </h3>
              <div className="space-y-2">
                {scheme.faqs.map((faq, idx) => (
                  <div 
                    key={idx} 
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-1"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Q: {faq.q}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">A: {faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Official Verification Reference */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Verified with National / State Gazette guidelines</span>
            </div>
            <a
              href={scheme.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 dark:text-teal-400 hover:underline flex items-center gap-1 font-semibold"
            >
              Official Department Reference <ExternalLink className="w-3 h-3" />
            </a>
          </div>

        </div>

        {/* Modal Actions Footer */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={toggleBookmark}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center justify-center gap-2"
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4 text-teal-600 fill-teal-600" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? 'Bookmarked' : 'Save Scheme'}</span>
            </button>
            <button
              onClick={handleAddToTracker}
              className={`flex-1 sm:flex-none px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center justify-center gap-2 ${
                isInTracker ? 'opacity-60 cursor-default' : ''
              }`}
            >
              <PlusCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{isInTracker ? 'In Pipeline' : 'Add to Tracker'}</span>
            </button>
          </div>

          <a
            href={scheme.applicationUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto px-7 py-2.5 bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 text-white rounded-2xl font-extrabold text-xs sm:text-sm shadow-md shadow-blue-900/20 flex items-center justify-center gap-2"
          >
            <span>Apply on Official Portal</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

      </div>
    </div>
  );
};
