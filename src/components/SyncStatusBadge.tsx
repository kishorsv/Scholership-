import React, { useState, useEffect } from 'react';
import { RefreshCcw, ShieldCheck, CheckCircle2, Clock, Globe2, Activity } from 'lucide-react';
import { SyncStatus } from '../types';
import { useToast } from './Toast';

export const SyncStatusBadge: React.FC = () => {
  const { showToast } = useToast();
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [syncing, setSyncing] = useState(false);

  const fetchStatus = () => {
    fetch('/api/sync/status')
      .then(res => res.json())
      .then(data => setSyncStatus(data))
      .catch(err => console.error('Sync status error:', err));
  };

  useEffect(() => {
    fetchStatus();
    // Poll every 60 seconds for background data freshness update
    const interval = setInterval(fetchStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleTriggerSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/sync/trigger', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast('Sources Synchronized', 'Verified application windows and gazette updates across NSP & SSP.');
        fetchStatus();
      }
    } catch (err) {
      showToast('Sync Error', 'Could not refresh data sources.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-3 sm:px-4 sm:py-2.5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Official Gateways Synced</span>
        </div>
        <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
        <span className="text-slate-500 dark:text-slate-400 text-[11px] hidden sm:inline">
          NSP, Karnataka SSP & myScheme live feeds
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-slate-400">
          Last checked: {syncStatus ? new Date(syncStatus.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
        </span>
        <button
          onClick={handleTriggerSync}
          disabled={syncing}
          className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 transition-colors disabled:opacity-50"
          title="Trigger Live Gateway Sync"
        >
          <RefreshCcw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-blue-600' : ''}`} />
        </button>
      </div>
    </div>
  );
};
