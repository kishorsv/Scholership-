import React, { useState } from 'react';
import { AuthProvider, ProtectedRoute } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { SchemeDirectory } from './components/SchemeDirectory';
import { SchemeDetailModal } from './components/SchemeDetailModal';
import { EligibilityWizard } from './components/EligibilityWizard';
import { EligibilityResults } from './components/EligibilityResults';
import { StudentDashboard } from './components/StudentDashboard';
import { ApplicationTracker } from './components/ApplicationTracker';
import { NotificationCenter } from './components/NotificationCenter';
import { AiAssistant } from './components/AiAssistant';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { INITIAL_SCHEMES, Scheme } from './data/schemes';
import { UserProfile, evaluateAllSchemes, EligibilityResult } from './utils/eligibilityEngine';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <MainApp />
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

function MainApp() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [schemes, setSchemes] = useState<Scheme[]>(INITIAL_SCHEMES);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [eligibilityResults, setEligibilityResults] = useState<EligibilityResult[] | null>(null);

  const handleEligibilityComplete = (profile: UserProfile) => {
    const results = evaluateAllSchemes(profile, schemes);
    setEligibilityResults(results);
    setCurrentTab('results');
  };

  const handleAddScheme = (newScheme: Scheme) => {
    setSchemes(prev => [newScheme, ...prev]);
  };

  const handleDeleteScheme = (schemeId: string) => {
    setSchemes(prev => prev.filter(s => s.id !== schemeId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-teal-500 selection:text-white">
      
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenAuth={() => setAuthModalOpen(true)}
        schemes={schemes}
        onSelectScheme={(scheme) => setSelectedScheme(scheme)}
      />

      <main className="flex-grow">
        {currentTab === 'home' && (
          <LandingPage
            setCurrentTab={setCurrentTab}
            schemes={schemes}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
          />
        )}

        {currentTab === 'directory' && (
          <SchemeDirectory
            schemes={schemes}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
          />
        )}

        {currentTab === 'eligibility' && (
          <EligibilityWizard
            onComplete={handleEligibilityComplete}
          />
        )}

        {currentTab === 'results' && eligibilityResults && (
          <EligibilityResults
            results={eligibilityResults}
            onRetake={() => setCurrentTab('eligibility')}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
          />
        )}

        {currentTab === 'tracker' && (
          <ApplicationTracker
            schemes={schemes}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
          />
        )}

        {(currentTab === 'dashboard' || currentTab === 'vault' || currentTab === 'documents') && (
          <ProtectedRoute onOpenAuth={() => setAuthModalOpen(true)}>
            <StudentDashboard
              schemes={schemes}
              onSelectScheme={(scheme) => setSelectedScheme(scheme)}
              onNavigateEligibility={() => setCurrentTab('eligibility')}
              initialTab={currentTab === 'vault' || currentTab === 'documents' ? 'documents' : 'overview'}
              onNavigateTab={(tab) => setCurrentTab(tab)}
            />
          </ProtectedRoute>
        )}

        {currentTab === 'notifications' && (
          <NotificationCenter
            schemes={schemes}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'ai-assistant' && (
          <AiAssistant />
        )}

        {currentTab === 'admin' && (
          <ProtectedRoute 
            onOpenAuth={() => setAuthModalOpen(true)}
            title="Administrator Portal"
            subtitle="Please sign in with administrator credentials or use demo session to manage schemes."
          >
            <AdminDashboard
              schemes={schemes}
              onAddScheme={handleAddScheme}
              onDeleteScheme={handleDeleteScheme}
            />
          </ProtectedRoute>
        )}
      </main>

      <Footer />

      {/* Scheme Detail Modal */}
      <SchemeDetailModal
        scheme={selectedScheme}
        onClose={() => setSelectedScheme(null)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

    </div>
  );
}
