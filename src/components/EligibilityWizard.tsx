import React, { useState } from 'react';
import { UserProfile } from '../utils/eligibilityEngine';
import { 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Sparkles, 
  User, 
  GraduationCap, 
  DollarSign, 
  FileCheck,
  Building,
  School,
  Check,
  RotateCcw,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

interface EligibilityWizardProps {
  onComplete: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
}

export const EligibilityWizard: React.FC<EligibilityWizardProps> = ({ onComplete, initialProfile }) => {
  const { userData, updateUserProfile } = useAuth();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const totalSteps = 5; // Step 1: Domicile & Demographics, Step 2: Education, Step 3: Income, Step 4: Special Criteria, Step 5: Review & Submit

  const [profile, setProfile] = useState<UserProfile>(
    userData?.profile || initialProfile || {
      age: 20,
      state: 'Karnataka',
      category: 'OBC',
      annualIncome: 180000,
      educationLevel: 'Undergraduate',
      marksPercentage: 75,
      gender: 'Female',
      isDisability: false
    }
  );

  const [isEvaluating, setIsEvaluating] = useState(false);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Final submission
      setIsEvaluating(true);
      setTimeout(async () => {
        try {
          await updateUserProfile(profile);
          showToast('Profile Saved', 'Eligibility criteria evaluated successfully.');
        } catch (e) {
          console.error(e);
        }
        setIsEvaluating(false);
        onComplete(profile);
      }, 650);
    }
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const eduOptions: { key: UserProfile['educationLevel']; title: string; desc: string; icon: string }[] = [
    { key: 'School', title: 'School (9th–12th)', desc: 'Pre-matric and high school studies', icon: '🏫' },
    { key: 'Diploma', title: 'Diploma / Polytechnic', desc: 'Technical & professional polytechnic', icon: '📐' },
    { key: 'Undergraduate', title: 'Undergraduate Degree', desc: 'B.Tech, B.Sc, B.Com, B.A, MBBS, etc.', icon: '🎓' },
    { key: 'Postgraduate', title: 'Postgraduate Master', desc: 'M.Tech, M.Sc, M.Com, MBA, etc.', icon: '📜' },
    { key: 'PhD', title: 'Ph.D / Doctorate', desc: 'Doctoral research fellowships', icon: '🔬' },
    { key: 'Vocational', title: 'Vocational / ITI', desc: 'Industrial training and skill courses', icon: '⚙️' }
  ];

  const categoryOptions: { key: UserProfile['category']; label: string; desc: string }[] = [
    { key: 'OBC', label: 'Other Backward Class (OBC)', desc: 'Eligible for BC welfare & state concessions' },
    { key: 'SC', label: 'Scheduled Caste (SC)', desc: 'Post-matric central sector, fee waiver' },
    { key: 'ST', label: 'Scheduled Tribe (ST)', desc: 'Tribal welfare & national scholarships' },
    { key: 'Minority', label: 'Notified Minority', desc: 'Muslim, Christian, Sikh, Buddhist, Jain, Parsi' },
    { key: 'EWS', label: 'Economically Weaker Section', desc: 'General merit with low family income' },
    { key: 'General', label: 'General / Open Merit', desc: 'Merit-cum-means and open fellowships' }
  ];

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Wizard Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white relative">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-extrabold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>Personalized Eligibility Engine</span>
            </span>
            <span className="font-bold text-slate-300">Step {step} of {totalSteps}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {step === 1 && 'Basic Background & Domicile'}
            {step === 2 && 'Current Course & Academic Level'}
            {step === 3 && 'Family Income & Financial Info'}
            {step === 4 && 'Social Category & Special Circumstances'}
            {step === 5 && 'Review & Calculate Eligibility'}
          </h2>

          <p className="text-xs text-slate-300 mt-1">
            {step === 1 && 'Your location determines state-specific schemes like Karnataka SSP or central quotas.'}
            {step === 2 && 'Helps distinguish between school stipends, polytechnic grants, and university fellowships.'}
            {step === 3 && 'Used to verify against official government family income caps.'}
            {step === 4 && 'Voluntary community and disability attributes mapped to welfare schemes.'}
            {step === 5 && 'Verify your inputs before running deterministic rule matching across verified schemes.'}
          </p>

          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full mt-5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-teal-400 h-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">

          {/* STEP 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-900 dark:text-white">
                    Your Age (Years) *
                  </label>
                  <span className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
                    Supported up to 35+ Years
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <select
                    value={profile.age || 20}
                    onChange={(e) => handleChange('age', parseInt(e.target.value, 10) || 20)}
                    className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-semibold"
                  >
                    {Array.from({ length: 22 }, (_, i) => i + 14).map((a) => (
                      <option key={a} value={a}>
                        {a} Years {a === 18 ? '(UG Entry)' : a === 22 ? '(Graduate)' : a === 25 ? '(Postgraduate)' : a === 30 ? '(Ph.D Fellow)' : a === 35 ? '(National Overseas & Advanced)' : ''}
                      </option>
                    ))}
                    <option value={36}>36 Years</option>
                    <option value={38}>38 Years</option>
                    <option value={40}>40 Years</option>
                    <option value={45}>45 Years (Senior Fellow)</option>
                  </select>

                  <input
                    type="number"
                    min="14"
                    max="45"
                    value={profile.age || 20}
                    onChange={(e) => handleChange('age', parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-3 text-center rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold"
                    title="Direct age input (up to 35+ years)"
                  />
                </div>

                {/* Quick Selection Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  <span className="text-[11px] text-slate-400 mr-1 font-medium">Quick Select:</span>
                  {[16, 18, 20, 22, 25, 28, 30, 32, 35].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleChange('age', preset)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-xl border transition-all ${
                        profile.age === preset
                          ? 'bg-teal-600 text-white border-teal-600 shadow-2xs scale-105'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                      }`}
                    >
                      {preset} yrs
                    </button>
                  ))}
                </div>

                <p className="text-[11px] text-slate-400 mt-1.5">
                  Schemes support students up to 35 years (e.g. National Overseas Scholarship allows up to 35 years; INSPIRE is 17–22 years).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                  Domicile State
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-2">
                  {['Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 'Other'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleChange('state', st)}
                      className={`p-3 rounded-2xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                        profile.state === st
                          ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-teal-300 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>{st}</span>
                      {profile.state === st && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-teal-400" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                  Gender
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Female', 'Male', 'Transgender'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleChange('gender', g)}
                      className={`p-3 rounded-2xl border text-xs font-bold transition-all text-center ${
                        profile.gender === g
                          ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-teal-300 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Education */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-2">
                  Select Your Current Education Level
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {eduOptions.map((edu) => (
                    <div
                      key={edu.key}
                      onClick={() => handleChange('educationLevel', edu.key)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                        profile.educationLevel === edu.key
                          ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/60 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <span className="text-2xl">{edu.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{edu.title}</p>
                          {profile.educationLevel === edu.key && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-teal-400" />}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{edu.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                  Previous Examination Percentage (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="35"
                    max="100"
                    value={profile.marksPercentage}
                    onChange={(e) => handleChange('marksPercentage', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <span className="absolute right-4 top-3.5 text-xs text-slate-400 font-bold">%</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Merit scholarships (like INSPIRE or AICTE Pragati) require cutoffs (e.g. 60% or 80%+).
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Income */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                  Annual Family Income (INR ₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-slate-400 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    step="10000"
                    value={profile.annualIncome}
                    onChange={(e) => handleChange('annualIncome', parseInt(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Total annual income certified by competent revenue authority (Tahsildar / Revenue Department).
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Quick Income Tiers</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[100000, 150000, 250000, 800000].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => handleChange('annualIncome', inc)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                        profile.annualIncome === inc
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-teal-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      ₹{(inc / 100000).toFixed(1)} Lakh / yr
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Category & Special Criteria */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-2">
                  Social Category / Community
                </label>
                <div className="space-y-2">
                  {categoryOptions.map((cat) => (
                    <div
                      key={cat.key}
                      onClick={() => handleChange('category', cat.key)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                        profile.category === cat.key
                          ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/60 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{cat.label}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{cat.desc}</p>
                      </div>
                      {profile.category === cat.key && <Check className="w-4 h-4 text-blue-600 dark:text-teal-400 shrink-0" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.isDisability}
                    onChange={(e) => handleChange('isDisability', e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Persons with Disabilities (PwD)</p>
                    <p className="text-[11px] text-slate-400">Certified 40% or benchmark disability (UDID card holder)</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* STEP 5: Review Answers */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <p>
                  Please review your profile details below. Our deterministic engine will instantly evaluate all matching rules without approximations.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[10px]">Academic Stage</span>
                  <span className="font-bold text-slate-900 dark:text-white">{profile.educationLevel}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Domicile State</span>
                  <span className="font-bold text-slate-900 dark:text-white">{profile.state}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Family Income</span>
                  <span className="font-bold text-slate-900 dark:text-white">₹{profile.annualIncome?.toLocaleString()} / yr</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Marks Percentage</span>
                  <span className="font-bold text-slate-900 dark:text-white">{profile.marksPercentage}%</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Social Category</span>
                  <span className="font-bold text-slate-900 dark:text-white">{profile.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Gender / PwD</span>
                  <span className="font-bold text-slate-900 dark:text-white">{profile.gender} {profile.isDisability ? '• PwD' : ''}</span>
                </div>
              </div>
            </div>
          )}

          {/* Actions Strip */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="px-5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
            ) : <div />}

            <button
              type="button"
              disabled={isEvaluating}
              onClick={handleNext}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-blue-900/20 flex items-center gap-2"
            >
              {isEvaluating ? (
                <span>Evaluating Criteria...</span>
              ) : step === totalSteps ? (
                <>
                  <span>Calculate Eligibility Report</span>
                  <Sparkles className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
