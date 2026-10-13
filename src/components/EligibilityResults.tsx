import React, { useState } from 'react';
import { EligibilityResult } from '../utils/eligibilityEngine';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  ExternalLink, 
  ShieldCheck, 
  Bookmark, 
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  FileText,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Scheme } from '../data/schemes';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import { db, doc, updateDoc } from '../firebase';

interface EligibilityResultsProps {
  results: EligibilityResult[];
  onRetake: () => void;
  onSelectScheme: (scheme: Scheme) => void;
}

export const EligibilityResults: React.FC<EligibilityResultsProps> = ({ 
  results, 
  onRetake, 
  onSelectScheme 
}) => {
  const { userData, currentUser } = useAuth();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<'all' | 'eligible' | 'potential' | 'ineligible'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredResults = results.filter(r => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const eligibleCount = results.filter(r => r.status === 'eligible').length;
  const potentialCount = results.filter(r => r.status === 'potential').length;
  const ineligibleCount = results.filter(r => r.status === 'ineligible').length;

  const toggleBookmark = async (schemeId: string, schemeName: string) => {
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in or use demo login to bookmark schemes.', 'info');
      return;
    }
    const currentSaved = userData?.savedSchemeIds || [];
    const isSaved = currentSaved.includes(schemeId);
    const updated = isSaved ? currentSaved.filter(id => id !== schemeId) : [...currentSaved, schemeId];
    
    try {
      const userRef = doc(db, 'users', userData!.uid);
      await updateDoc(userRef, { savedSchemeIds: updated });
      showToast(isSaved ? 'Bookmark Removed' : 'Scheme Saved', `${schemeName} updated in your bookmarks.`);
    } catch (err) {
      console.error('Error updating bookmarks:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-7 sm:p-9 rounded-3xl shadow-xl border border-blue-800/40">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>Deterministic Verification Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Personal Eligibility Assessment Report
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Evaluated against {results.length} active government scholarships and welfare schemes.
          </p>
        </div>

        <button
          onClick={onRetake}
          className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center justify-center gap-2 self-start md:self-auto shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Update Criteria & Retake
        </button>
      </div>

      {/* 2. Filter Status Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <button
          onClick={() => setFilter('all')}
          className={`p-5 rounded-3xl border text-left transition-all ${
            filter === 'all'
              ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-900 shadow-md ring-2 ring-blue-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
          }`}
        >
          <p className="text-3xl font-black text-slate-900 dark:text-white">{results.length}</p>
          <p className="text-xs font-bold text-slate-500 mt-1">Total Evaluated</p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">All active schemes</span>
        </button>

        <button
          onClick={() => setFilter('eligible')}
          className={`p-5 rounded-3xl border text-left transition-all ${
            filter === 'eligible'
              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-md ring-2 ring-emerald-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
          }`}
        >
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{eligibleCount}</p>
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mt-1">Likely Eligible</p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Criteria fully satisfied</span>
        </button>

        <button
          onClick={() => setFilter('potential')}
          className={`p-5 rounded-3xl border text-left transition-all ${
            filter === 'potential'
              ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 shadow-md ring-2 ring-amber-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
          }`}
        >
          <p className="text-3xl font-black text-amber-600 dark:text-amber-400">{potentialCount}</p>
          <p className="text-xs font-bold text-amber-700 dark:text-amber-300 mt-1">Potential Matches</p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Additional info needed</span>
        </button>

        <button
          onClick={() => setFilter('ineligible')}
          className={`p-5 rounded-3xl border text-left transition-all ${
            filter === 'ineligible'
              ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 shadow-md ring-2 ring-rose-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
          }`}
        >
          <p className="text-3xl font-black text-rose-600 dark:text-rose-400">{ineligibleCount}</p>
          <p className="text-xs font-bold text-rose-700 dark:text-rose-300 mt-1">Not Eligible</p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Specific exclusion reason</span>
        </button>

      </div>

      {/* Official Disclaimer */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
        <span>
          <strong>Official Note:</strong> Final grant approval and disbursement decisions rest solely with the administering government ministries and scholarship boards after document verification.
        </span>
      </div>

      {/* 3. Detailed Results List */}
      <div className="space-y-4">
        {filteredResults.map(({ scheme, status, matchedCriteria, failedCriteria, matchScore }) => {
          const isExpanded = expandedId === scheme.id;
          const isSaved = userData?.savedSchemeIds?.includes(scheme.id);

          return (
            <div
              key={scheme.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-lg transition-all space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {status === 'eligible' && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Likely Eligible
                      </span>
                    )}
                    {status === 'potential' && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold border border-amber-200 dark:border-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Potential Match
                      </span>
                    )}
                    {status === 'ineligible' && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 text-[10px] font-extrabold border border-rose-200 dark:border-rose-800">
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        Not Eligible
                      </span>
                    )}

                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {scheme.category}
                    </span>

                    <span className="text-xs text-slate-400 font-semibold">
                      Match Fit: {matchScore}%
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-950 dark:text-white leading-tight">
                    {scheme.name}
                  </h3>
                  <p className="text-xs text-slate-400">{scheme.department}</p>
                </div>

                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                  <div className="text-left lg:text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Assistance Amount</span>
                    <p className="text-sm sm:text-base font-extrabold text-teal-600 dark:text-teal-400">
                      {scheme.benefitAmount}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleBookmark(scheme.id, scheme.name)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                      title="Save / Bookmark"
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4 text-teal-600 fill-teal-600" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => onSelectScheme(scheme)}
                      className="px-4 py-2 bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-teal-300 hover:bg-blue-100 dark:hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
                    >
                      View Details
                    </button>
                    <a
                      href={scheme.applicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl shadow-xs transition-colors"
                      title="Apply on Official Website"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>

              </div>

              {/* Expandable Criteria Section */}
              <div className="pt-2">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1.5"
                >
                  <span>{isExpanded ? 'Hide Criteria Breakdown' : 'Show Why This Scheme Matched Your Profile'}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {isExpanded && (
                  <div className="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2 text-xs animate-in fade-in duration-150">
                    {matchedCriteria.length > 0 && (
                      <div>
                        <p className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">Satisfied Criteria:</p>
                        <div className="space-y-1">
                          {matchedCriteria.map((c, i) => (
                            <div key={i} className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {failedCriteria.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60">
                        <p className="font-bold text-rose-700 dark:text-rose-300 mb-1">Unmet Conditions:</p>
                        <div className="space-y-1">
                          {failedCriteria.map((c, i) => (
                            <div key={i} className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                              <XCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
