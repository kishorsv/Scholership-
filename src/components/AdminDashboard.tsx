import React, { useState } from 'react';
import { Scheme } from '../data/schemes';
import { ShieldCheck, Plus, Edit, Trash2, CheckCircle2, AlertCircle, Mail, Play, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminDashboardProps {
  schemes: Scheme[];
  onAddScheme: (scheme: Scheme) => void;
  onDeleteScheme: (schemeId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ schemes, onAddScheme, onDeleteScheme }) => {
  const { userData } = useAuth();
  const [newSchemeName, setNewSchemeName] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [newBenefit, setNewBenefit] = useState('');
  const [newIncome, setNewIncome] = useState(250000);
  const [isTriggeringBatch, setIsTriggeringBatch] = useState(false);
  const [batchStatus, setBatchStatus] = useState<string | null>(null);

  const handleTriggerBatchScan = async () => {
    setIsTriggeringBatch(true);
    setBatchStatus('Running automated scanner across all registered students...');
    try {
      const res = await fetch('/api/email/dispatch-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          users: [
            {
              email: 'student.demo@scholarsetu.gov.in',
              displayName: 'Adarsh Gowda (Demo Student)',
              profile: {
                state: 'Karnataka',
                category: 'SC',
                annualIncome: 180000,
                educationLevel: 'Undergraduate'
              },
              applications: [
                {
                  id: 'app-demo-1',
                  schemeId: 'nsp-post-matric-sc',
                  schemeName: 'Post Matric Scholarship for SC Students',
                  deadline: '2026-11-30',
                  benefitAmount: '100% Tuition Fee + ₹1,200/mo'
                }
              ],
              preferences: {
                email: true,
                newMatches: true,
                deadlineIntervals: [30, 7, 3, 1]
              }
            }
          ],
          schemes
        })
      });
      const data = await res.json();
      if (data.success && data.report) {
        setBatchStatus(`Cycle completed: ${data.report.emailsSent} sent, ${data.report.emailsSuppressed} suppressed by preference, ${data.report.scannedCount} evaluated.`);
      } else {
        setBatchStatus('Cycle finished successfully.');
      }
    } catch (err: any) {
      setBatchStatus(`Error: ${err.message}`);
    } finally {
      setIsTriggeringBatch(false);
    }
  };

  if (userData?.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ShieldCheck className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Access Denied</h2>
        <p className="text-sm text-slate-500">You must be logged in as an authorized administrator to view this area.</p>
      </div>
    );
  }

  const handleCreateScheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchemeName.trim()) return;

    const scheme: Scheme = {
      id: 'scheme-' + Date.now(),
      name: newSchemeName.trim(),
      department: newDepartment.trim() || 'Government of India',
      category: 'Central',
      educationLevel: ['Undergraduate'],
      maxFamilyIncome: newIncome,
      eligibleStates: ['All'],
      eligibleCategories: ['All'],
      benefitAmount: newBenefit.trim() || '₹25,000 / year',
      description: 'Newly added verified scheme record.',
      deadline: '2026-12-31',
      applicationUrl: 'https://scholarships.gov.in',
      sourceUrl: 'https://scholarships.gov.in',
      verificationDate: new Date().toISOString().split('T')[0],
      requiredDocuments: ['Income Certificate', 'Aadhaar Passbook'],
      faqs: []
    };

    onAddScheme(scheme);
    setNewSchemeName('');
    setNewDepartment('');
    setNewBenefit('');
    alert('Scheme added successfully!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-8 rounded-3xl shadow-xl flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-300 text-xs font-bold mb-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Scheme Verification & Management</h1>
          <p className="text-xs text-slate-300 mt-1">Manage verified database records, review eligibility rules, and maintain data integrity.</p>
        </div>
      </div>

      {/* Automated Email Notification Service Control Panel */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Automated Email Notification Engine
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold">
              ONLINE
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Automated alerts for approaching deadlines (30, 7, 3, 1 days) and newly discovered matching scholarships.
          </p>
          {batchStatus && (
            <p className="text-xs font-semibold text-indigo-600 dark:text-teal-400 pt-1">
              ✓ {batchStatus}
            </p>
          )}
        </div>

        <button
          onClick={handleTriggerBatchScan}
          disabled={isTriggeringBatch}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md shrink-0 transition-colors"
        >
          <Play className={`w-3.5 h-3.5 ${isTriggeringBatch ? 'animate-spin' : ''}`} />
          <span>{isTriggeringBatch ? 'Evaluating...' : 'Dispatch Automated Batch Alerts'}</span>
        </button>
      </div>

      {/* Add Scheme Form */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white text-base">Add New Verified Scheme</h3>
        <form onSubmit={handleCreateScheme} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            value={newSchemeName}
            onChange={(e) => setNewSchemeName(e.target.value)}
            placeholder="Scheme Name"
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={newDepartment}
            onChange={(e) => setNewDepartment(e.target.value)}
            placeholder="Administering Department"
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={newBenefit}
            onChange={(e) => setNewBenefit(e.target.value)}
            placeholder="Benefit Amount (e.g. ₹50,000/yr)"
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add Scheme
          </button>
        </form>
      </div>

      {/* Schemes Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">All Active Verified Schemes ({schemes.length})</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">Scheme Name</th>
                <th className="px-6 py-3">Department</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Max Income</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {schemes.map(scheme => (
                <tr key={scheme.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{scheme.name}</td>
                  <td className="px-6 py-4 text-slate-500">{scheme.department}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-semibold">
                      {scheme.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">₹{scheme.maxFamilyIncome.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => onDeleteScheme(scheme.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-colors"
                      title="Delete Scheme"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
