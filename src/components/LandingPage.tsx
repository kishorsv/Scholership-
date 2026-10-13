import React, { useState } from 'react';
import { 
  Search, 
  ShieldCheck, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  Award, 
  Users, 
  BookOpen, 
  ExternalLink,
  Clock,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  FileCheck,
  Check,
  HelpCircle,
  ChevronDown,
  Building2,
  Lock,
  Globe2
} from 'lucide-react';
import { Scheme } from '../data/schemes';

interface LandingPageProps {
  setCurrentTab: (tab: string) => void;
  schemes: Scheme[];
  onSelectScheme: (scheme: Scheme) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ setCurrentTab, schemes, onSelectScheme }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [demoState, setDemoState] = useState<'Karnataka' | 'Central'>('Karnataka');

  const faqs = [
    {
      q: 'How does ScholarSetu AI determine my eligibility?',
      a: 'We evaluate your exact background parameters (domicile state, social category, annual family income, education level, and academic percentage) using deterministic rule-based logic mapped to official government guidelines from NSP, myScheme, and SSP Karnataka. No AI guessing is used for approval decisions.'
    },
    {
      q: 'Are these official government scholarship portals?',
      a: 'ScholarSetu AI is an independent advisory and eligibility discovery platform. We link directly to verified official government portals—such as scholarships.gov.in (NSP) and ssp.karnataka.gov.in—where you submit your final application.'
    },
    {
      q: 'Do I need to submit sensitive documents like Aadhaar or bank passbooks here?',
      a: 'Never. ScholarSetu AI never asks for your Aadhaar number, banking credentials, or original identity papers to check eligibility. You only input general eligibility criteria, and we give you a preparation checklist.'
    },
    {
      q: 'What is the role of Setu AI?',
      a: 'Setu AI is our grounded conversational advisor powered by Gemini. It helps decode confusing government notifications, explains specific document requirements (such as RD numbers for Karnataka certificates), and helps you stay on track with deadlines.'
    },
    {
      q: 'Can I track deadlines and application statuses?',
      a: 'Yes. Our Cloud Firestore-backed Application Tracker allows you to manage scholarship states (Interested, Preparing Documents, Submitted, Approved), log application acknowledgment IDs, and keep checklist items organized.'
    }
  ];

  return (
    <div className="space-y-24 sm:space-y-32 pb-24 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-20 sm:pb-28 bg-radial from-blue-900/10 via-transparent to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-xs font-bold border border-blue-200/80 dark:border-blue-800/80 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Verified for Academic Year 2026–27</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-teal-600 dark:text-teal-400">100% Deterministic Match</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-[1.08]">
                Your Future Deserves <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-blue-700 via-teal-600 to-indigo-600 bg-clip-text text-transparent">
                  Every Opportunity.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Discover scholarships and government schemes matched to your education, eligibility, and goals—all in one intelligent platform.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
                <button
                  onClick={() => setCurrentTab('eligibility')}
                  className="w-full sm:w-auto px-7 py-4 bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-900/20 hover:shadow-blue-900/30 transition-all flex items-center justify-center gap-2.5 text-sm sm:text-base group"
                >
                  <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>Check My Eligibility</span>
                </button>
                <button
                  onClick={() => setCurrentTab('directory')}
                  className="w-full sm:w-auto px-7 py-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 font-bold rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <span>Explore Opportunities</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {/* Trust statement */}
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-4 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Officially Verified Criteria</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Zero Sensitive ID Required</span>
                </div>
              </div>

              {/* Key Metrics Strip */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/80 dark:border-slate-800 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white">100+</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verified Schemes</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">₹80K</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Max Annual Aid</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">0%</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Data Guesswork</p>
                </div>
              </div>

            </div>

            {/* Right Visual: Realistic Product Dashboard Preview */}
            <div className="lg:col-span-5 relative">
              
              {/* Subtle glowing backdrop */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-blue-600/10 via-teal-500/10 to-indigo-600/10 rounded-3xl blur-2xl pointer-events-none"></div>

              <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200/90 dark:border-slate-800 space-y-5">
                
                {/* Header bar of the preview */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400"></span>
                    <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                    <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
                    <span className="text-[11px] font-bold text-slate-400 ml-2">Live Match Preview</span>
                  </div>
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    94% High Fit
                  </span>
                </div>

                {/* Primary Preview Card */}
                <div 
                  onClick={() => onSelectScheme(schemes[0])}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3 cursor-pointer hover:border-teal-500 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                        Central Sector
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-1.5">
                        Post Matric Scholarship for SC Students
                      </h4>
                      <p className="text-[11px] text-slate-400">Ministry of Social Justice & Empowerment</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Assistance Value</span>
                      <span className="font-extrabold text-teal-600 dark:text-teal-400">Full Tuition + ₹15K</span>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Portal Deadline</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">30 Nov 2026</span>
                    </div>
                  </div>
                </div>

                {/* Secondary Preview Widget: Karnataka SSP */}
                <div 
                  onClick={() => onSelectScheme(schemes[1])}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 cursor-pointer hover:border-teal-500 transition-colors shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                      Karnataka SSP
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" /> Approaching
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs truncate">
                    Vidyasiri - CM Food & Accommodation Scheme
                  </h4>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span>Hostel / PG Food Allowance</span>
                    <span className="font-bold text-slate-900 dark:text-white">₹1,500 / month</span>
                  </div>
                </div>

                {/* Floating Assistant prompt chip */}
                <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-900 to-slate-900 text-white flex items-center justify-between shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-300">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Ask Setu AI</p>
                      <p className="text-[10px] text-slate-300">"What documents do I need for SSP?"</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setCurrentTab('ai-assistant')}
                    className="px-3 py-1 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-[10px] font-extrabold transition-colors"
                  >
                    Ask
                  </button>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HOW THE ELIGIBILITY CHECKER WORKS (3-STEP PROCESS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>Structured Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            How ScholarSetu AI Works
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            A frictionless, rule-based approach to financial aid discovery without confusion or data risk.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs relative group hover:border-blue-500 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-extrabold text-lg flex items-center justify-center shadow-xs">
              01
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
              Enter Simple Academic Criteria
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Provide your course, domicile state, board marks, category, and family income through our private multi-step wizard.
            </p>
            <div className="pt-2 text-[11px] text-teal-600 dark:text-teal-400 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Takes under 90 seconds
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs relative group hover:border-teal-500 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 font-extrabold text-lg flex items-center justify-center shadow-xs">
              02
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
              Instant Deterministic Matching
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Our rule engine evaluates every single condition against official guidelines. You see exact reasons for every match or disqualification.
            </p>
            <div className="pt-2 text-[11px] text-teal-600 dark:text-teal-400 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Transparent criteria breakdown
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs relative group hover:border-indigo-500 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold text-lg flex items-center justify-center shadow-xs">
              03
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
              Track & Apply Officially
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Prepare necessary documents using our built-in checklists, track milestones on the Kanban board, and apply directly on NSP or SSP.
            </p>
            <div className="pt-2 text-[11px] text-teal-600 dark:text-teal-400 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Direct links to official portals
            </div>
          </div>

        </div>
      </section>

      {/* 3. FEATURED & VERIFIED SCHOLARSHIPS DIRECTORY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>Verified Directory</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Featured Active Schemes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Hand-verified scholarships with official portal linkages and current application cycles.
            </p>
          </div>

          <button
            onClick={() => setCurrentTab('directory')}
            className="text-xs font-bold text-blue-600 dark:text-teal-400 hover:underline flex items-center gap-1.5 self-start md:self-auto"
          >
            <span>View All {schemes.length} Schemes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {schemes.slice(0, 3).map((scheme) => (
            <div
              key={scheme.id}
              onClick={() => onSelectScheme(scheme)}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-xl hover:border-teal-500/80 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {scheme.category}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {scheme.educationLevel[0]}
                  </span>
                </div>

                <h3 className="font-bold text-slate-950 dark:text-white text-base leading-snug group-hover:text-blue-600 dark:group-hover:text-teal-400 transition-colors">
                  {scheme.name}
                </h3>
                <p className="text-[11px] text-slate-400">{scheme.department}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {scheme.description}
                </p>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Assistance Amount</p>
                  <p className="text-xs font-bold text-teal-600 dark:text-teal-400">{scheme.benefitAmount}</p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. BENEFIT AND REQUIRED DOCUMENTS OVERVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden border border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
                <FileCheck className="w-4 h-4 text-teal-400" />
                <span>Document Readiness Center</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Never miss an application due to missing paperwork.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Most scholarship rejections occur because students prepare certificates too late. ScholarSetu AI details the exact documents needed for central and state schemes before you even begin applying.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Income Certificate (Tahsil/RD #)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Aadhaar-Seeded Bank Passbook</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Caste & Domicile Proof</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>College Bonafide & Fee Receipts</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <h4 className="font-bold text-sm text-white">Application Preparation Checklist</h4>
              <p className="text-xs text-slate-400">All checklists stay synced in your private dashboard account.</p>
              <div className="space-y-2 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-700 flex items-center justify-between">
                  <span className="text-slate-300">Verify Tahsil Income Limit</span>
                  <span className="text-emerald-400 font-bold">Ready</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-700 flex items-center justify-between">
                  <span className="text-slate-300">College Bonafide Attestation</span>
                  <span className="text-amber-400 font-bold">In Progress</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-700 flex items-center justify-between">
                  <span className="text-slate-300">Submit on National Portal</span>
                  <span className="text-slate-500 font-bold">Upcoming</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. SETU AI ASSISTANT SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Contextual AI Advisor</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Meet Setu AI: Your 24/7 Scholarship Mentor
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Have complex questions about whether dual scholarships are permissible? Unsure which document satisfies the domicile requirement? Setu AI provides answers grounded in official ministry regulations.
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                💡 <span className="font-semibold">Example Query:</span> "I am pursuing B.Tech in Bangalore with family income ₹2.2L. Which Karnataka SSP schemes apply?"
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                💡 <span className="font-semibold">Example Query:</span> "Can I apply for both AICTE Pragati and Post-Matric SC scholarship?"
              </div>
            </div>
            <button
              onClick={() => setCurrentTab('ai-assistant')}
              className="px-6 py-3.5 bg-gradient-to-r from-blue-700 to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-900/20 text-xs sm:text-sm flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Try Setu AI Advisor
            </button>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">Setu AI Advisor</h4>
                <p className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Grounded in Verified Data
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 max-w-[85%] text-slate-800 dark:text-slate-200">
                Can I apply for Vidyasiri if I live in a private PG?
              </div>
              <div className="p-3.5 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-900/60 max-w-[90%] ml-auto text-teal-900 dark:text-teal-200 leading-relaxed">
                Yes! The Vidyasiri scheme specifically covers students residing in paying guest (PG) accommodations or rented rooms away from their hometown. You must upload a PG rent agreement and college bonafide certificate on the Karnataka SSP portal.
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 6. TRANSPARENCY & OFFICIAL DATA INTEGRITY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Data Transparency & Trust
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            We are dedicated to truthful digital public service information.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <Building2 className="w-6 h-6 text-blue-600 mb-2" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Official Ministry Sources</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Every scheme entry is stamped with its source URL, managing ministry, and last verification timestamp.
            </p>
          </div>
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <Lock className="w-6 h-6 text-teal-600 mb-2" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Privacy First</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              We never ask for sensitive credentials or original document uploads. Your privacy is paramount.
            </p>
          </div>
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <Globe2 className="w-6 h-6 text-indigo-600 mb-2" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Direct Portal Linkage</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Applications are completed directly through official portals like scholarships.gov.in and ssp.karnataka.gov.in.
            </p>
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clear answers regarding eligibility calculations, application tracking, and official sources.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. STRONG FINAL CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-950 rounded-3xl p-8 sm:p-14 text-white text-center space-y-6 shadow-2xl relative overflow-hidden border border-blue-800/40">
          <div className="max-w-2xl mx-auto space-y-4 relative z-10">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Start Your Journey
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to find every scholarship you qualify for?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Join thousands of students across India who discover and track their government education grants with clarity.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setCurrentTab('eligibility')}
                className="w-full sm:w-auto px-8 py-3.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold rounded-2xl shadow-xl transition-all text-sm flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                Check Eligibility Now
              </button>
              <button
                onClick={() => setCurrentTab('directory')}
                className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/20 transition-all text-sm"
              >
                Browse Directory
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
