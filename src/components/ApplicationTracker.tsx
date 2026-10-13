import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Scheme } from '../data/schemes';
import { ApplicationItem, ApplicationStatus, ApplicationChecklistItem } from '../types';
import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from '../firebase';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Trash2, 
  Edit3, 
  Columns, 
  List, 
  FileCheck, 
  ArrowRight, 
  ChevronRight,
  ShieldCheck,
  Award,
  Sparkles,
  X,
  Mail
} from 'lucide-react';
import { useToast } from './Toast';

interface ApplicationTrackerProps {
  schemes: Scheme[];
  onSelectScheme?: (scheme: Scheme) => void;
}

const STATUS_COLUMNS: { key: ApplicationStatus; label: string; color: string; badgeBg: string; border: string }[] = [
  { key: 'Interested', label: 'Interested', color: 'text-slate-700 dark:text-slate-300', badgeBg: 'bg-slate-100 dark:bg-slate-800', border: 'border-slate-300 dark:border-slate-700' },
  { key: 'Preparing', label: 'Preparing Documents', color: 'text-amber-700 dark:text-amber-300', badgeBg: 'bg-amber-100 dark:bg-amber-950/80', border: 'border-amber-300 dark:border-amber-800' },
  { key: 'Ready to Apply', label: 'Ready to Apply', color: 'text-blue-700 dark:text-blue-300', badgeBg: 'bg-blue-100 dark:bg-blue-950/80', border: 'border-blue-300 dark:border-blue-800' },
  { key: 'Submitted', label: 'Submitted Externally', color: 'text-indigo-700 dark:text-indigo-300', badgeBg: 'bg-indigo-100 dark:bg-indigo-950/80', border: 'border-indigo-300 dark:border-indigo-800' },
  { key: 'Under Review', label: 'Under Review', color: 'text-purple-700 dark:text-purple-300', badgeBg: 'bg-purple-100 dark:bg-purple-950/80', border: 'border-purple-300 dark:border-purple-800' },
  { key: 'Approved', label: 'Approved & Awarded', color: 'text-emerald-700 dark:text-emerald-300', badgeBg: 'bg-emerald-100 dark:bg-emerald-950/80', border: 'border-emerald-300 dark:border-emerald-800' },
];

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({ schemes, onSelectScheme }) => {
  const { currentUser, userData, isGuest } = useAuth();
  const { showToast } = useToast();
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<ApplicationItem | null>(null);

  // New Application Form State
  const [selectedSchemeId, setSelectedSchemeId] = useState('');
  const [customSchemeName, setCustomSchemeName] = useState('');
  const [customDeadline, setCustomDeadline] = useState('');
  const [initialStatus, setInitialStatus] = useState<ApplicationStatus>('Interested');
  const [customNotes, setCustomNotes] = useState('');
  const [appNumber, setAppNumber] = useState('');
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);

  const handleSendDeadlineEmail = async (app: ApplicationItem) => {
    if (!app.deadline) {
      showToast('No Deadline', 'This application does not have a deadline set.', 'info');
      return;
    }
    const to = userData?.preferences?.emailAddress || currentUser?.email || 'student.demo@scholarsetu.gov.in';
    setSendingEmailId(app.id);
    try {
      const res = await fetch('/api/email/send-deadline-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to,
          recipientName: currentUser?.displayName || 'Student',
          scheme: {
            id: app.schemeId,
            name: app.schemeName,
            deadline: app.deadline,
            benefitAmount: app.benefitAmount,
            applicationUrl: app.portalUrl
          },
          diffDays: 7,
          preferences: userData?.preferences
        })
      });
      const result = await res.json();
      if (result.success) {
        showToast('Deadline Email Dispatched', `Reminder sent to ${to}. Check inbox or Notification Center Outbox.`);
      } else if (result.status === 'SUPPRESSED_BY_PREFERENCE') {
        showToast('Alert Suppressed', result.message, 'info');
      } else {
        showToast('Notice', result.message || 'Notification recorded.');
      }
    } catch (err: any) {
      showToast('Email Error', err.message || 'Failed to dispatch email alert.', 'error');
    } finally {
      setSendingEmailId(null);
    }
  };

  // Real-time Firestore sync or Guest local state
  useEffect(() => {
    if (!currentUser) {
      setApplications([]);
      setLoading(false);
      return;
    }

    if (isGuest) {
      // Guest demo mode: initialize with default or existing demo apps
      const demoApps: ApplicationItem[] = userData?.applications?.length ? userData.applications : [
        {
          id: 'demo-1',
          schemeId: 'nsp-post-matric-sc',
          schemeName: 'Post Matric Scholarship for SC Students (Central Sector)',
          category: 'Central',
          status: 'Preparing',
          applicationNumber: 'NSP2026-94821',
          deadline: '2026-11-30',
          benefitAmount: 'Full Tuition Fee + Maintenance Allowance up to ₹15,000/year',
          portalUrl: 'https://scholarships.gov.in',
          notes: 'Income certificate submitted to Taluk office. Awaiting Tahsildar signature.',
          checklist: [
            { id: 'c1', task: 'Income Certificate obtained', completed: false },
            { id: 'c2', task: 'Caste Certificate verified', completed: true },
            { id: 'c3', task: 'Aadhaar mapped to bank account', completed: true },
            { id: 'c4', task: 'Bonafide certificate from college', completed: true }
          ],
          updatedAt: new Date().toISOString().split('T')[0]
        },
        {
          id: 'demo-2',
          schemeId: 'vidyasiri-kar',
          schemeName: "Vidhyasiri - Chief Minister's Food & Accommodation Scholarship",
          category: 'State (Karnataka)',
          status: 'Interested',
          deadline: '2026-12-15',
          benefitAmount: '₹1,500/month for hostel food expenses',
          portalUrl: 'https://ssp.karnataka.gov.in',
          notes: 'Eligible through Karnataka SSP. Need PG rent receipt.',
          checklist: [
            { id: 'c1', task: 'Check SSP Student ID', completed: true },
            { id: 'c2', task: 'PG/Hostel verification form', completed: false }
          ],
          updatedAt: new Date().toISOString().split('T')[0]
        }
      ];
      setApplications(demoApps);
      setLoading(false);
      return;
    }

    // Live Firestore subscription from subcollection `/users/{userId}/applications`
    try {
      const appsCollectionRef = collection(db, 'users', currentUser.uid, 'applications');
      const unsubscribe = onSnapshot(appsCollectionRef, (snapshot) => {
        const loadedApps: ApplicationItem[] = [];
        snapshot.forEach((docSnap) => {
          loadedApps.push({ id: docSnap.id, ...docSnap.data() } as ApplicationItem);
        });
        
        // Also check if any applications exist in user document root
        if (loadedApps.length === 0 && userData?.applications && userData.applications.length > 0) {
          setApplications(userData.applications);
        } else {
          setApplications(loadedApps);
        }
        setLoading(false);
      }, (err) => {
        console.warn('Firestore subscription error (fallback to local user doc):', err);
        setApplications(userData?.applications || []);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error('Error attaching Firestore tracker listener:', err);
      setApplications(userData?.applications || []);
      setLoading(false);
    }
  }, [currentUser, isGuest, userData]);

  // Update Status in Firestore
  const handleUpdateStatus = async (appId: string, newStatus: ApplicationStatus) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    const updatedApp: ApplicationItem = {
      ...app,
      status: newStatus,
      submittedAt: newStatus === 'Submitted' && !app.submittedAt ? new Date().toISOString().split('T')[0] : app.submittedAt,
      updatedAt: new Date().toISOString().split('T')[0]
    };

    // Optimistic UI update
    setApplications(prev => prev.map(a => a.id === appId ? updatedApp : a));
    showToast('Status Updated', `${app.schemeName} is now in "${newStatus}".`);

    if (!isGuest && currentUser) {
      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', appId);
        await setDoc(appDocRef, updatedApp, { merge: true });

        // Also sync user document applications array for convenience
        const userDocRef = doc(db, 'users', currentUser.uid);
        const updatedList = applications.map(a => a.id === appId ? updatedApp : a);
        await updateDoc(userDocRef, { applications: updatedList });
      } catch (err) {
        console.error('Failed to update application status in Firestore:', err);
      }
    }
  };

  // Save new Application
  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    let schemeName = customSchemeName;
    let deadline = customDeadline;
    let category = 'Other';
    let portalUrl = '';
    let benefitAmount = '';

    if (selectedSchemeId && selectedSchemeId !== 'custom') {
      const matched = schemes.find(s => s.id === selectedSchemeId);
      if (matched) {
        schemeName = matched.name;
        deadline = matched.deadline;
        category = matched.category;
        portalUrl = matched.applicationUrl;
        benefitAmount = matched.benefitAmount;
      }
    }

    if (!schemeName.trim()) {
      alert('Please enter or select a scholarship name.');
      return;
    }

    const newId = 'app-' + Date.now();
    const newApp: ApplicationItem = {
      id: newId,
      userId: currentUser.uid,
      schemeId: selectedSchemeId || 'custom',
      schemeName,
      category,
      status: initialStatus,
      applicationNumber: appNumber.trim() || undefined,
      deadline: deadline || undefined,
      benefitAmount: benefitAmount || undefined,
      portalUrl: portalUrl || undefined,
      notes: customNotes.trim() || undefined,
      checklist: [
        { id: 'chk-1', task: 'Check official eligibility requirements', completed: true },
        { id: 'chk-2', task: 'Prepare required certificates & marksheets', completed: initialStatus !== 'Interested' },
        { id: 'chk-3', task: 'Register / Sign in on official portal', completed: ['Submitted', 'Under Review', 'Approved'].includes(initialStatus) },
        { id: 'chk-4', task: 'Submit application & save acknowledgment receipt', completed: ['Submitted', 'Under Review', 'Approved'].includes(initialStatus) }
      ],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    const updated = [newApp, ...applications];
    setApplications(updated);

    if (!isGuest && currentUser) {
      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', newId);
        await setDoc(appDocRef, newApp);

        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, { applications: updated });
      } catch (err) {
        console.error('Error saving application to Firestore:', err);
      }
    }

    // Reset Form
    setSelectedSchemeId('');
    setCustomSchemeName('');
    setCustomDeadline('');
    setCustomNotes('');
    setAppNumber('');
    setIsAddModalOpen(false);
  };

  // Delete Application
  const handleDeleteApplication = async (appId: string) => {
    if (!window.confirm('Are you sure you want to remove this application from your tracker?')) return;

    const updated = applications.filter(a => a.id !== appId);
    setApplications(updated);

    if (!isGuest && currentUser) {
      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', appId);
        await deleteDoc(appDocRef);

        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, { applications: updated });
      } catch (err) {
        console.error('Error deleting application from Firestore:', err);
      }
    }
  };

  // Save changes to editing application
  const handleSaveAppEdit = async (updatedApp: ApplicationItem) => {
    const updated = applications.map(a => a.id === updatedApp.id ? updatedApp : a);
    setApplications(updated);
    setEditingApp(null);

    if (!isGuest && currentUser) {
      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', updatedApp.id);
        await setDoc(appDocRef, updatedApp, { merge: true });

        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, { applications: updated });
      } catch (err) {
        console.error('Error updating application in Firestore:', err);
      }
    }
  };

  // Toggle checklist item
  const toggleChecklist = async (appId: string, checkId: string) => {
    const target = applications.find(a => a.id === appId);
    if (!target) return;

    const newChecklist = (target.checklist || []).map(c => 
      c.id === checkId ? { ...c, completed: !c.completed } : c
    );

    const updatedApp = { ...target, checklist: newChecklist, updatedAt: new Date().toISOString().split('T')[0] };
    await handleSaveAppEdit(updatedApp);
  };

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.schemeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (app.applicationNumber && app.applicationNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (app.notes && app.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate metrics
  const totalCount = applications.length;
  const preparingCount = applications.filter(a => a.status === 'Preparing').length;
  const submittedCount = applications.filter(a => ['Submitted', 'Under Review'].includes(a.status)).length;
  const approvedCount = applications.filter(a => a.status === 'Approved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-teal-800/40">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>Synced with Cloud Firestore</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Scholarship Application Tracker</h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Manage your scholarship application milestones in one unified dashboard: track preparation, store official application numbers, log external portal submissions, and celebrate approvals.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-3 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded-xl shadow-lg transition-all text-xs sm:text-sm flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Track New Scholarship
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-400">Total Tracked</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{totalCount}</p>
          <p className="text-[10px] text-slate-500 mt-1">Scholarships in pipeline</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-amber-500">In Preparation</p>
          <p className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">{preparingCount}</p>
          <p className="text-[10px] text-slate-500 mt-1">Gathering certificates & docs</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-indigo-500">Submitted Externally</p>
          <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{submittedCount}</p>
          <p className="text-[10px] text-slate-500 mt-1">Pending verification</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-emerald-500">Approved & Awarded</p>
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{approvedCount}</p>
          <p className="text-[10px] text-slate-500 mt-1">Disbursements granted</p>
        </div>
      </div>

      {/* Controls Bar: Search, Filter, View Mode */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto flex-grow">
          <div className="relative flex-grow max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by scholarship, app #, or notes..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white"
          >
            <option value="All">All Statuses</option>
            {STATUS_COLUMNS.map(col => (
              <option key={col.key} value={col.key}>{col.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
              title="Kanban Board View"
            >
              <Columns className="w-4 h-4" />
              <span className="hidden sm:inline">Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
              title="Table / List View"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500">Loading your applications from Firestore...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center mx-auto text-2xl">
            📋
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No applications in this view</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Start by tracking an existing verified scheme from the directory or add any government grant you are applying for.
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-500/20"
          >
            Track Your First Scholarship
          </button>
        </div>
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-start">
          {STATUS_COLUMNS.map((column) => {
            const columnApps = filteredApps.filter(a => a.status === column.key);
            return (
              <div
                key={column.key}
                className="bg-slate-50/80 dark:bg-slate-900/60 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 flex flex-col min-h-[450px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className={`text-xs font-bold ${column.color}`}>{column.label}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {columnApps.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 flex-grow">
                  {columnApps.map((app) => (
                    <div
                      key={app.id}
                      className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all space-y-2 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-snug">
                          {app.schemeName}
                        </h4>
                        <button
                          onClick={() => setEditingApp(app)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-teal-600 rounded-md transition-opacity"
                          title="Edit details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {app.applicationNumber && (
                        <div className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded max-w-fit">
                          ID: {app.applicationNumber}
                        </div>
                      )}

                      {app.deadline && (
                        <div className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                          <Calendar className="w-3 h-3" />
                          <span>Due: {app.deadline}</span>
                        </div>
                      )}

                      {app.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 italic bg-slate-50 dark:bg-slate-800/40 p-1.5 rounded">
                          "{app.notes}"
                        </p>
                      )}

                      {/* Checklist Quick Progress */}
                      {app.checklist && app.checklist.length > 0 && (
                        <div className="pt-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                            <span>Checklist</span>
                            <span>{app.checklist.filter(c => c.completed).length}/{app.checklist.length}</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-teal-500 h-full"
                              style={{ width: `${(app.checklist.filter(c => c.completed).length / app.checklist.length) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {/* Move to next stage button */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateStatus(app.id, e.target.value as ApplicationStatus)}
                          className="text-[10px] font-semibold bg-transparent border-0 text-teal-600 dark:text-teal-400 focus:ring-0 cursor-pointer p-0"
                        >
                          {STATUS_COLUMNS.map(c => (
                            <option key={c.key} value={c.key}>➔ {c.label}</option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1">
                          {app.deadline && (
                            <button
                              onClick={() => handleSendDeadlineEmail(app)}
                              disabled={sendingEmailId === app.id}
                              className="text-slate-400 hover:text-blue-600 dark:hover:text-teal-400 p-1 rounded transition-colors"
                              title="Send deadline alert to my email"
                            >
                              <Mail className={`w-3 h-3 ${sendingEmailId === app.id ? 'animate-spin text-blue-600' : ''}`} />
                            </button>
                          )}
                          {app.portalUrl && (
                            <a
                              href={app.portalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-teal-600 p-1"
                              title="Open Official Portal"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST / TABLE VIEW */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Scholarship Scheme</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Application ID</th>
                  <th className="px-6 py-3.5">Deadline</th>
                  <th className="px-6 py-3.5">Checklist</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredApps.map((app) => {
                  const statusCol = STATUS_COLUMNS.find(c => c.key === app.status);
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-white text-sm">{app.schemeName}</div>
                        {app.notes && <p className="text-[11px] text-slate-400 truncate max-w-xs">{app.notes}</p>}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateStatus(app.id, e.target.value as ApplicationStatus)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${statusCol?.badgeBg} ${statusCol?.color} ${statusCol?.border} focus:outline-none`}
                        >
                          {STATUS_COLUMNS.map(c => (
                            <option key={c.key} value={c.key}>{c.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-700 dark:text-slate-300">
                        {app.applicationNumber || '—'}
                      </td>
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-300 font-medium">
                        {app.deadline || '—'}
                      </td>
                      <td className="px-6 py-4">
                        {app.checklist && app.checklist.length > 0 ? (
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            {app.checklist.filter(c => c.completed).length} of {app.checklist.length} done
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {app.deadline && (
                            <button
                              onClick={() => handleSendDeadlineEmail(app)}
                              disabled={sendingEmailId === app.id}
                              className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Send deadline alert to my email"
                            >
                              <Mail className={`w-4 h-4 ${sendingEmailId === app.id ? 'animate-spin text-blue-600' : ''}`} />
                            </button>
                          )}
                          <button
                            onClick={() => setEditingApp(app)}
                            className="p-1.5 text-slate-500 hover:text-teal-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                            title="Edit / View Checklist"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {app.portalUrl && (
                            <a
                              href={app.portalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                              title="Go to Official Portal"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW APPLICATION */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 bg-gradient-to-r from-teal-900 to-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">Track a Scholarship</h3>
                <p className="text-xs text-slate-300">Add to your live Firestore pipeline</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateApplication} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Choose from Verified Directory</label>
                <select
                  value={selectedSchemeId}
                  onChange={(e) => setSelectedSchemeId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="">-- Select a Verified Scheme --</option>
                  {schemes.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
                  ))}
                  <option value="custom">+ Other / Custom Scholarship</option>
                </select>
              </div>

              {(selectedSchemeId === 'custom' || !selectedSchemeId) && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Scholarship / Scheme Name</label>
                  <input
                    type="text"
                    required={selectedSchemeId === 'custom' || !selectedSchemeId}
                    value={customSchemeName}
                    onChange={(e) => setCustomSchemeName(e.target.value)}
                    placeholder="e.g. Karnataka SSP Vidyasiri or Central Merit Grant"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Initial Status</label>
                  <select
                    value={initialStatus}
                    onChange={(e) => setInitialStatus(e.target.value as ApplicationStatus)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {STATUS_COLUMNS.map(c => (
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Deadline (if known)</label>
                  <input
                    type="date"
                    value={customDeadline}
                    onChange={(e) => setCustomDeadline(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Official Application / Registration # (Optional)</label>
                <input
                  type="text"
                  value={appNumber}
                  onChange={(e) => setAppNumber(e.target.value)}
                  placeholder="e.g. NSP-2026-88192 or RD0039129"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Private Notes</label>
                <textarea
                  rows={3}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Submitted income certificate to Tahsildar office on Monday..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold shadow-md shadow-teal-500/20"
                >
                  Save to Tracker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT / DETAILS VIEW FOR AN APPLICATION */}
      {editingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 bg-gradient-to-r from-teal-900 to-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">{editingApp.schemeName}</h3>
                <p className="text-xs text-slate-300">Application Management & Checklist</p>
              </div>
              <button onClick={() => setEditingApp(null)} className="p-1 text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <select
                    value={editingApp.status}
                    onChange={(e) => setEditingApp({ ...editingApp, status: e.target.value as ApplicationStatus })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                  >
                    {STATUS_COLUMNS.map(c => (
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Official Application ID</label>
                  <input
                    type="text"
                    value={editingApp.applicationNumber || ''}
                    onChange={(e) => setEditingApp({ ...editingApp, applicationNumber: e.target.value })}
                    placeholder="e.g. NSP2026-90412"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white">Required Steps & Documents Checklist</h4>
                  <span className="text-[10px] text-slate-400">Click to toggle</span>
                </div>
                <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                  {(editingApp.checklist || []).map(item => (
                    <div
                      key={item.id}
                      onClick={() => toggleChecklist(editingApp.id, item.id)}
                      className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => {}}
                        className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className={`text-xs ${item.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {item.task}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes & Next Actions</label>
                <textarea
                  rows={3}
                  value={editingApp.notes || ''}
                  onChange={(e) => setEditingApp({ ...editingApp, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteApplication(editingApp.id);
                    setEditingApp(null);
                  }}
                  className="text-red-500 hover:text-red-600 font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove from Tracker
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingApp(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveAppEdit(editingApp)}
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold shadow-md shadow-teal-500/20"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
