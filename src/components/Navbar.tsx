import React, { useState } from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Sparkles, 
  LayoutDashboard, 
  BookmarkCheck, 
  FileSearch,
  CheckCircle2,
  Bell,
  Clock,
  Layers,
  ChevronDown,
  Globe2,
  Check,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage, LanguageCode } from '../context/LanguageContext';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './NotificationBell';
import { Scheme } from '../data/schemes';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenAuth: () => void;
  schemes: Scheme[];
  onSelectScheme?: (scheme: Scheme) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentTab, 
  setCurrentTab, 
  onOpenAuth,
  schemes,
  onSelectScheme
}) => {
  const { currentUser, userData, logout, loginAsGuest, isGuest } = useAuth();
  const { language, setLanguage, t, languages } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const trackedCount = userData?.applications?.length || 0;
  const savedCount = userData?.savedSchemeIds?.length || 0;

  const currentLangObj = languages.find(l => l.code === language) || languages[0];

  return (
    <header className="sticky top-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Identity */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group" 
            onClick={() => setCurrentTab('home')}
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-blue-700 via-teal-600 to-indigo-600 p-[1.5px] shadow-md shadow-blue-900/15 group-hover:scale-[1.02] transition-transform">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center text-teal-400">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-teal-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg sm:text-xl text-slate-950 dark:text-white tracking-tight">
                  Scholar<span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">Setu</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/60">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                National Scholarship & Welfare Intelligence
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentTab === 'home' 
                  ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
              }`}
            >
              {t('nav.home', 'Home')}
            </button>
            <button
              onClick={() => setCurrentTab('directory')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentTab === 'directory' 
                  ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
              }`}
            >
              {t('nav.directory', 'Scheme Directory')}
            </button>
            <button
              onClick={() => setCurrentTab('eligibility')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                currentTab === 'eligibility' 
                  ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
              }`}
            >
              <FileSearch className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              {t('nav.eligibility', 'Check Eligibility')}
            </button>
            <button
              onClick={() => setCurrentTab('tracker')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                currentTab === 'tracker' 
                  ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>{t('nav.tracker', 'Application Tracker')}</span>
              {trackedCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center font-bold">
                  {trackedCount}
                </span>
              )}
            </button>
            {currentUser && (
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  currentTab === 'dashboard' 
                    ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold shadow-xs' 
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-indigo-500" />
                {t('nav.dashboard', 'Student Dashboard')}
              </button>
            )}
            <button
              onClick={() => setCurrentTab('ai-assistant')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                currentTab === 'ai-assistant' 
                  ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('nav.aiAssistant', 'Setu AI Advisor')}</span>
            </button>
          </nav>

          {/* Right Action Group */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
                title="Select Language"
              >
                <Globe2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span className="hidden sm:inline">{currentLangObj.nativeName}</span>
                <span className="sm:hidden font-mono uppercase text-[10px]">{language}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    Indian Regional Languages
                  </div>
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors ${
                        language === l.code
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-medium">{l.nativeName}</span>
                        <span className="text-[10px] text-slate-400">{l.label}</span>
                      </div>
                      {language === l.code && <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <NotificationBell 
              schemes={schemes} 
              onOpenCenter={() => setCurrentTab('notifications')} 
              onSelectScheme={onSelectScheme} 
            />
            <ThemeToggle />

            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-blue-700 to-teal-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                    {userData?.displayName ? userData.displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight max-w-[110px] truncate">
                      {userData?.displayName || 'Student'}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      {isGuest ? 'Guest Demo' : 'Verified Profile'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{userData?.displayName}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{userData?.email}</p>
                      {isGuest && (
                        <span className="inline-block mt-2 text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                          Guest Demo Session
                        </span>
                      )}
                    </div>

                    <div className="py-1 text-xs">
                      <button
                        onClick={() => { setCurrentTab('dashboard'); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center gap-2.5 font-medium"
                      >
                        <LayoutDashboard className="w-4 h-4 text-slate-400" />
                        Student Dashboard
                      </button>
                      <button
                        onClick={() => { setCurrentTab('vault'); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between font-medium"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-emerald-500" />
                          <span>My Documents Vault</span>
                        </div>
                        {(userData?.documents?.length ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                            {userData?.documents?.length}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => { setCurrentTab('tracker'); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between font-medium"
                      >
                        <div className="flex items-center gap-2.5">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>Application Tracker</span>
                        </div>
                        {trackedCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">
                            {trackedCount}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => { setCurrentTab('notifications'); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center gap-2.5 font-medium"
                      >
                        <Bell className="w-4 h-4 text-slate-400" />
                        Notification Center
                      </button>
                      <button
                        onClick={() => { setCurrentTab('eligibility'); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center gap-2.5 font-medium"
                      >
                        <FileSearch className="w-4 h-4 text-slate-400" />
                        Update Eligibility Profile
                      </button>
                    </div>

                    <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => { logout(); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2.5 font-semibold"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>

                    <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5 font-medium">
                      <GraduationCap className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                      <span>Developed by <span className="text-slate-600 dark:text-slate-300 font-semibold">Kishor SV</span></span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={loginAsGuest}
                  className="hidden md:inline-flex text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 px-3.5 py-2 rounded-xl transition-all border border-teal-200/80 dark:border-teal-800/60 shadow-xs"
                >
                  Quick Demo
                </button>
                <button
                  onClick={onOpenAuth}
                  className="bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl shadow-md shadow-blue-900/20 transition-all flex items-center gap-1.5"
                >
                  <User className="w-4 h-4" />
                  <span>Get Started</span>
                </button>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md px-4 pt-4 pb-6 space-y-1.5 shadow-xl">
          <button
            onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              currentTab === 'home' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t('nav.home', 'Home')}
          </button>
          <button
            onClick={() => { setCurrentTab('directory'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              currentTab === 'directory' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t('nav.directory', 'Scheme Directory')}
          </button>
          <button
            onClick={() => { setCurrentTab('eligibility'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              currentTab === 'eligibility' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            <FileSearch className="w-4 h-4 text-teal-600" />
            {t('nav.eligibility', 'Eligibility Checker')}
          </button>
          <button
            onClick={() => { setCurrentTab('tracker'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
              currentTab === 'tracker' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>{t('nav.tracker', 'Application Tracker')}</span>
            </div>
            {trackedCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-slate-800 text-[10px] font-bold">
                {trackedCount}
              </span>
            )}
          </button>
          {currentUser && (
            <>
              <button
                onClick={() => { setCurrentTab('dashboard'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  currentTab === 'dashboard' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                {t('nav.dashboard', 'Student Dashboard')}
              </button>
              <button
                onClick={() => { setCurrentTab('vault'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  currentTab === 'vault' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>My Documents Vault</span>
              </button>
            </>
          )}
          <button
            onClick={() => { setCurrentTab('ai-assistant'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              currentTab === 'ai-assistant' ? 'bg-blue-50 dark:bg-slate-900 text-blue-700 dark:text-teal-300 font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            {t('nav.aiAssistant', 'Setu AI Assistant')}
          </button>

          {/* Mobile Language Selector */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 px-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
              Language / भाषा:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLanguage(l.code);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs text-left font-medium border transition-colors ${
                    language === l.code
                      ? 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border-teal-300 dark:border-teal-700 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {l.nativeName}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-3.5 py-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Appearance</span>
            <ThemeToggle showLabel={true} />
          </div>

          {!currentUser && (
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => { loginAsGuest(); setMobileMenuOpen(false); }}
                className="w-full text-center py-2.5 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 rounded-xl text-xs font-bold border border-teal-200 dark:border-teal-800"
              >
                Quick Demo Login
              </button>
            </div>
          )}

          {/* Subtle Creator Credit in Mobile Menu */}
          <div className="pt-3 mt-1 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <GraduationCap className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>ScholarSetu AI • Developed by <span className="font-semibold text-slate-700 dark:text-slate-200">Kishor SV</span></span>
          </div>
        </div>
      )}
    </header>
  );
};
