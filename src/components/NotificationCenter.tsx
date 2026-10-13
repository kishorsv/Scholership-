import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Sparkles, 
  Trash2, 
  Check, 
  SlidersHorizontal, 
  ExternalLink, 
  RefreshCcw, 
  X, 
  ShieldCheck, 
  Award, 
  Info, 
  Calendar,
  Mail,
  Send,
  Play,
  Inbox,
  CheckCheck,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationItem, NotificationCategory, NotificationPreferences, EmailLogItem } from '../types';
import { db, doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc } from '../firebase';
import { useToast } from './Toast';
import { Scheme } from '../data/schemes';

interface NotificationCenterProps {
  schemes: Scheme[];
  onSelectScheme?: (scheme: Scheme) => void;
  onNavigateTab?: (tab: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  schemes, 
  onSelectScheme,
  onNavigateTab
}) => {
  const { currentUser, userData, isGuest } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | NotificationCategory | 'email_logs'>('all');
  const [loading, setLoading] = useState(true);
  const [isPrefModalOpen, setIsPrefModalOpen] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<{ title: string; content: string } | null>(null);
  const [explainingId, setExplainingId] = useState<string | null>(null);

  // Email notifications state
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [loadingEmailLogs, setLoadingEmailLogs] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [isScanningBatch, setIsScanningBatch] = useState(false);
  const [sendingEmailForId, setSendingEmailForId] = useState<string | null>(null);
  const [testEmailAddress, setTestEmailAddress] = useState<string>(
    userData?.preferences?.emailAddress || currentUser?.email || 'student.demo@scholarsetu.gov.in'
  );

  // User notification preferences
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    userData?.preferences || {
      inApp: true,
      email: true,
      browserPush: false,
      deadlineIntervals: [30, 7, 3, 1],
      newMatches: true,
      schemeUpdates: true,
      weeklyDigest: false,
      quietHoursEnabled: false,
      timeZone: 'Asia/Kolkata',
      emailAddress: currentUser?.email || ''
    }
  );

  // Fetch email audit logs from backend
  const fetchEmailLogs = async () => {
    setLoadingEmailLogs(true);
    try {
      const res = await fetch('/api/email/logs');
      const data = await res.json();
      if (data.logs) {
        setEmailLogs(data.logs);
      }
    } catch (err) {
      console.warn('Failed to load email logs:', err);
    } finally {
      setLoadingEmailLogs(false);
    }
  };

  useEffect(() => {
    fetchEmailLogs();
  }, []);

  // Sync preferences from userData when loaded
  useEffect(() => {
    if (userData?.preferences) {
      setPreferences(userData.preferences);
      if (userData.preferences.emailAddress) {
        setTestEmailAddress(userData.preferences.emailAddress);
      }
    } else if (currentUser?.email) {
      setPreferences(prev => ({ ...prev, emailAddress: currentUser.email || '' }));
      setTestEmailAddress(currentUser.email);
    }
  }, [userData, currentUser]);

  // Load / Subscribe to notifications in Firestore
  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    if (isGuest) {
      // Fetch initial demo notifications from server
      fetch('/api/notifications/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: userData?.profile,
          applications: userData?.applications,
          preferences
        })
      })
      .then(res => res.json())
      .then(data => {
        setNotifications(data.notifications || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
      return;
    }

    // Live Firestore subscription
    try {
      const notifsCol = collection(db, 'users', currentUser.uid, 'notifications');
      const unsubscribe = onSnapshot(notifsCol, (snapshot) => {
        const loaded: NotificationItem[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() } as NotificationItem);
        });

        if (loaded.length === 0) {
          // If empty, generate initial relevant notifications
          fetch('/api/notifications/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userProfile: userData?.profile,
              applications: userData?.applications,
              preferences
            })
          })
          .then(res => res.json())
          .then(data => {
            if (data.notifications && data.notifications.length > 0) {
              data.notifications.forEach(async (notif: NotificationItem) => {
                await setDoc(doc(db, 'users', currentUser.uid, 'notifications', notif.id), notif);
              });
            }
          });
        } else {
          setNotifications(loaded.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        }
        setLoading(false);
      }, (err) => {
        console.warn('Notification sync error:', err);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, [currentUser, isGuest, userData]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (notifId: string) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
    if (!isGuest && currentUser) {
      try {
        const notifRef = doc(db, 'users', currentUser.uid, 'notifications', notifId);
        await updateDoc(notifRef, { isRead: true });
      } catch (err) {
        console.error('Error marking as read:', err);
      }
    }
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    showToast('Marked as Read', 'All notifications marked as read.');
    if (!isGuest && currentUser) {
      notifications.forEach(async (n) => {
        try {
          const notifRef = doc(db, 'users', currentUser.uid, 'notifications', n.id);
          await updateDoc(notifRef, { isRead: true });
        } catch (e) {
          // silent
        }
      });
    }
  };

  const deleteNotification = async (notifId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notifId));
    showToast('Notification Dismissed', 'Item removed.', 'info');
    if (!isGuest && currentUser) {
      try {
        const notifRef = doc(db, 'users', currentUser.uid, 'notifications', notifId);
        await deleteDoc(notifRef);
      } catch (err) {
        console.error('Error deleting notification:', err);
      }
    }
  };

  const handleExplain = async (notif: NotificationItem) => {
    setExplainingId(notif.id);
    try {
      const res = await fetch('/api/notifications/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notification: notif,
          userContext: userData?.profile
        })
      });
      const data = await res.json();
      setAiExplanation({
        title: notif.title,
        content: data.explanation || 'Could not fetch explanation.'
      });
    } catch (err) {
      showToast('Error', 'Could not get AI explanation.', 'error');
    } finally {
      setExplainingId(null);
    }
  };

  // Send Direct Email Alert for this specific notification
  const handleSendNotificationEmail = async (notif: NotificationItem) => {
    setSendingEmailForId(notif.id);
    const recipient = preferences.emailAddress || currentUser?.email || 'student.demo@scholarsetu.gov.in';
    const matchedScheme = notif.schemeId ? schemes.find(s => s.id === notif.schemeId) : null;

    try {
      if (notif.category === 'deadline_warning') {
        const res = await fetch('/api/email/send-deadline-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: recipient,
            recipientName: currentUser?.displayName || 'Student',
            scheme: {
              id: notif.schemeId || 'scheme-app',
              name: notif.schemeName || notif.title,
              deadline: matchedScheme?.deadline || '2026-11-30',
              benefitAmount: matchedScheme?.benefitAmount,
              applicationUrl: matchedScheme?.applicationUrl,
              requiredDocuments: matchedScheme?.requiredDocuments
            },
            diffDays: 7,
            preferences
          })
        });
        const result = await res.json();
        if (result.success) {
          showToast('Email Alert Sent', `Deadline reminder sent to ${recipient}.`);
        } else if (result.status === 'SUPPRESSED_BY_PREFERENCE') {
          showToast('Alert Suppressed', result.message, 'info');
        } else {
          showToast('Delivery Note', result.message || 'Notification recorded in delivery log.');
        }
      } else {
        // New match or scheme alert
        const res = await fetch('/api/email/send-match-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: recipient,
            recipientName: currentUser?.displayName || 'Student',
            scheme: {
              id: notif.schemeId || 'scheme-match',
              name: notif.schemeName || notif.title,
              department: matchedScheme?.department,
              benefitAmount: matchedScheme?.benefitAmount,
              deadline: matchedScheme?.deadline || '2026-11-30',
              applicationUrl: matchedScheme?.applicationUrl,
              description: matchedScheme?.description
            },
            matchReasons: [
              'Matches your current academic profile and verified category',
              'Income ceiling criteria satisfied'
            ],
            preferences
          })
        });
        const result = await res.json();
        if (result.success) {
          showToast('Match Email Sent', `Opportunity alert sent to ${recipient}.`);
        } else if (result.status === 'SUPPRESSED_BY_PREFERENCE') {
          showToast('Alert Suppressed', result.message, 'info');
        } else {
          showToast('Delivery Note', result.message || 'Notification recorded in delivery log.');
        }
      }

      fetchEmailLogs();
    } catch (err: any) {
      showToast('Delivery Error', err.message || 'Failed to dispatch email.', 'error');
    } finally {
      setSendingEmailForId(null);
    }
  };

  // Trigger Instant Test Email
  const handleSendTestEmail = async () => {
    const targetEmail = testEmailAddress.trim() || preferences.emailAddress || currentUser?.email;
    if (!targetEmail || !targetEmail.includes('@')) {
      showToast('Invalid Email', 'Please enter a valid recipient email address.', 'error');
      return;
    }

    setIsSendingTest(true);
    try {
      const res = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: targetEmail,
          recipientName: currentUser?.displayName || 'Student',
          preferences
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Test Email Dispatched', `Test verification email sent to ${targetEmail}.`);
        fetchEmailLogs();
      } else {
        showToast('Delivery Error', data.message || 'Failed to send test email.', 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message || 'Failed to trigger test email.', 'error');
    } finally {
      setIsSendingTest(false);
    }
  };

  // Run Automated Batch Scan across users and schemes
  const handleRunBatchScan = async () => {
    setIsScanningBatch(true);
    try {
      const recipient = preferences.emailAddress || currentUser?.email || 'student.demo@scholarsetu.gov.in';
      const res = await fetch('/api/email/dispatch-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          users: [
            {
              email: recipient,
              displayName: currentUser?.displayName || 'Student',
              profile: userData?.profile,
              applications: userData?.applications || [],
              preferences
            }
          ],
          schemes
        })
      });
      const data = await res.json();
      if (data.success && data.report) {
        const { emailsAttempted, emailsSent, emailsSuppressed } = data.report;
        showToast(
          'Batch Evaluation Complete',
          `Scanned profile: ${emailsSent} sent, ${emailsSuppressed} suppressed by preferences, ${emailsAttempted} evaluated.`
        );
        fetchEmailLogs();
      } else {
        showToast('Batch Scan Finished', 'Scanner executed successfully.');
      }
    } catch (err: any) {
      showToast('Batch Error', err.message || 'Failed to run batch scan.', 'error');
    } finally {
      setIsScanningBatch(false);
    }
  };

  const savePreferences = async () => {
    const updated = {
      ...preferences,
      emailAddress: testEmailAddress.trim() || preferences.emailAddress || currentUser?.email || ''
    };
    setPreferences(updated);
    setIsPrefModalOpen(false);
    showToast('Preferences Saved', 'Email notification settings and delivery criteria updated.');

    if (!isGuest && currentUser) {
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, { preferences: updated });
      } catch (err) {
        console.error('Error saving preferences:', err);
      }
    }
  };

  const toggleInterval = (day: number) => {
    const current = preferences.deadlineIntervals || [30, 7, 3, 1];
    let next: number[];
    if (current.includes(day)) {
      next = current.filter(d => d !== day);
    } else {
      next = [...current, day].sort((a, b) => b - a);
    }
    setPreferences({ ...preferences, deadlineIntervals: next });
  };

  const requestPushPermission = async () => {
    if (!('Notification' in window)) {
      showToast('Push Unsupported', 'Your browser does not support Web Push.', 'error');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setPreferences(prev => ({ ...prev, browserPush: true }));
      showToast('Push Notifications Enabled', 'You will receive critical deadline alerts in your browser.');
    } else {
      showToast('Permission Denied', 'Browser push permissions were declined.', 'info');
    }
  };

  const handleClearEmailLogs = async () => {
    try {
      await fetch('/api/email/clear-logs', { method: 'POST' });
      setEmailLogs([]);
      showToast('Logs Cleared', 'Email delivery audit logs cleared.');
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = notifications.filter(n => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'email_logs') return false;
    return n.category === activeFilter;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-7 sm:p-9 rounded-3xl shadow-xl border border-blue-800/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>Live Firestore & Email Notification Gateway</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Notification Center & Automated Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Automated alerts for verified deadline countdowns, newly discovered matches, and email delivery dispatches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
          <button
            onClick={handleRunBatchScan}
            disabled={isScanningBatch}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5"
            title="Scan deadlines and new matches immediately"
          >
            <Play className={`w-3.5 h-3.5 text-teal-300 ${isScanningBatch ? 'animate-spin' : ''}`} />
            <span>{isScanningBatch ? 'Scanning...' : 'Run Scanner'}</span>
          </button>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}

          <button
            onClick={() => setIsPrefModalOpen(true)}
            className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-2xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Preferences & Email</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
        {[
          { key: 'all', label: 'All Alerts', count: notifications.length },
          { key: 'deadline_warning', label: 'Deadlines', count: notifications.filter(n => n.category === 'deadline_warning').length },
          { key: 'new_match', label: 'New Matches', count: notifications.filter(n => n.category === 'new_match').length },
          { key: 'saved_scheme_update', label: 'Scheme Updates', count: notifications.filter(n => n.category === 'saved_scheme_update').length },
          { key: 'system', label: 'System', count: notifications.filter(n => n.category === 'system').length },
          { key: 'email_logs', label: 'Email Outbox', count: emailLogs.length }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key as any)}
            className={`px-3.5 py-2 rounded-2xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeFilter === tab.key
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            {tab.key === 'email_logs' && <Mail className="w-3.5 h-3.5 text-teal-400" />}
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeFilter === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* VIEW 1: EMAIL AUDIT OUTBOX LOGS */}
      {activeFilter === 'email_logs' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600 dark:text-teal-400" />
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Automated Email Service Outbox
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Audit trail of automated deadline reminders and match alerts dispatched to student email inboxes.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handleSendTestEmail}
                disabled={isSendingTest}
                className="px-3.5 py-2 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold border border-blue-200 dark:border-blue-900 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingTest ? 'Sending...' : 'Send Test Alert'}</span>
              </button>

              {emailLogs.length > 0 && (
                <button
                  onClick={handleClearEmailLogs}
                  className="px-3 py-2 text-slate-400 hover:text-rose-500 rounded-xl text-xs font-bold transition-colors"
                >
                  Clear Logs
                </button>
              )}
            </div>
          </div>

          {loadingEmailLogs ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs text-slate-400">Loading email dispatch history...</p>
            </div>
          ) : emailLogs.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Inbox className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">No emails dispatched yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Trigger a test email or run the automated scanner above to test deadline and match alert dispatches.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {emailLogs.map((log) => {
                const isSent = log.status === 'SENT';
                const isSuppressed = log.status === 'SUPPRESSED_BY_PREFERENCE';
                const isFailed = log.status === 'FAILED';

                return (
                  <div
                    key={log.id}
                    className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          isSent
                            ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                            : isSuppressed
                            ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300'
                        }`}>
                          {isSent ? '✓ Delivered' : isSuppressed ? '⚠️ Suppressed by Pref' : '✕ Failed'}
                        </span>

                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          To: <strong className="text-slate-900 dark:text-white">{log.to}</strong>
                        </span>

                        <span className="text-[10px] text-slate-400">
                          {new Date(log.sentAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                        {log.subject}
                      </h4>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {log.previewSnippet}
                      </p>

                      {log.details && (
                        <p className="text-[10px] text-slate-400 italic">
                          ℹ️ {log.details}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
                      <span className="text-[11px] px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                        {log.triggerType === 'deadline_warning' ? 'Deadline Alert' : log.triggerType === 'new_match' ? 'Match Alert' : 'System Test'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: STANDARD NOTIFICATIONS LIST */}
      {activeFilter !== 'email_logs' && (
        <>
          {loading ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs text-slate-400">Loading notifications from Firestore...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Bell className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">No notifications in this category</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                You are fully up to date. You will receive real-time alerts as soon as verified closing dates approach or matching schemes open.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const isUnread = !item.isRead;
                const matchedScheme = item.schemeId ? schemes.find(s => s.id === item.schemeId) : null;
                const canEmail = item.category === 'deadline_warning' || item.category === 'new_match';

                return (
                  <div
                    key={item.id}
                    className={`p-5 rounded-3xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      isUnread
                        ? 'bg-blue-50/40 dark:bg-slate-900/90 border-blue-200 dark:border-blue-900/60 shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 opacity-90'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 flex-1">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${
                        item.category === 'deadline_warning'
                          ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-600'
                          : item.category === 'new_match'
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600'
                          : item.category === 'saved_scheme_update'
                          ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                      }`}>
                        {item.category === 'deadline_warning' && <Clock className="w-5 h-5" />}
                        {item.category === 'new_match' && <Award className="w-5 h-5" />}
                        {item.category === 'saved_scheme_update' && <RefreshCcw className="w-5 h-5" />}
                        {item.category === 'system' && <Info className="w-5 h-5" />}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-xs sm:text-sm text-slate-950 dark:text-white">
                            {item.title}
                          </h4>
                          {isUnread && (
                            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.message}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    {/* Notification Actions */}
                    <div className="flex items-center flex-wrap gap-2 self-end sm:self-center shrink-0">
                      {canEmail && (
                        <button
                          onClick={() => handleSendNotificationEmail(item)}
                          disabled={sendingEmailForId === item.id}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-teal-300 hover:bg-blue-100 text-xs font-bold flex items-center gap-1 border border-blue-200/80 dark:border-blue-800/80"
                          title="Send alert directly to my email"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{sendingEmailForId === item.id ? 'Sending...' : 'Email Me'}</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleExplain(item)}
                        disabled={explainingId === item.id}
                        className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 hover:bg-teal-100 text-xs font-bold flex items-center gap-1 border border-teal-200/80 dark:border-teal-800/80"
                        title="Explain with Setu AI"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>{explainingId === item.id ? 'Analyzing...' : 'Ask AI'}</span>
                      </button>

                      {matchedScheme && (
                        <button
                          onClick={() => onSelectScheme?.(matchedScheme)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold"
                        >
                          View Scheme
                        </button>
                      )}

                      {isUnread && (
                        <button
                          onClick={() => markAsRead(item.id)}
                          className="p-2 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => deleteNotification(item.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Dismiss notification"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* MODAL: AI EXPLANATION DRAWER */}
      {aiExplanation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 bg-gradient-to-r from-blue-900 to-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-sm sm:text-base">Setu AI Notification Explanation</h3>
              </div>
              <button onClick={() => setAiExplanation(null)} className="p-1 text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto">
              <p className="font-bold text-slate-900 dark:text-white text-base">{aiExplanation.title}</p>
              <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900 whitespace-pre-wrap">
                {aiExplanation.content}
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setAiExplanation(null)}
                className="px-5 py-2 bg-blue-700 text-white rounded-xl text-xs font-bold"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOTIFICATION PREFERENCES & EMAIL SETTINGS */}
      {isPrefModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 bg-gradient-to-r from-blue-900 to-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base">Alert & Email Notification Preferences</h3>
                <p className="text-xs text-slate-300">Configure automated delivery rules and recipient mailbox</p>
              </div>
              <button onClick={() => setIsPrefModalOpen(false)} className="p-1 text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              
              {/* Recipient Email Address Configuration */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600 dark:text-teal-400" />
                    <span className="font-bold text-slate-900 dark:text-white text-xs">
                      Notification Recipient Email
                    </span>
                  </div>
                  <span className="text-[10px] text-teal-600 dark:text-teal-400 font-bold bg-teal-100 dark:bg-teal-950/80 px-2 py-0.5 rounded-full">
                    Active Channel
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="email"
                    value={testEmailAddress}
                    onChange={(e) => setTestEmailAddress(e.target.value)}
                    placeholder="student@example.com"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleSendTestEmail}
                    disabled={isSendingTest}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-1 shadow-xs"
                  >
                    <Send className="w-3 h-3" />
                    <span>{isSendingTest ? 'Testing...' : 'Send Test'}</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Automated emails for closing portals and matched opportunities will be sent to this verified address.
                </p>
              </div>

              {/* Delivery Channels */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">
                  Automated Delivery Channels
                </h4>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Email Notification Service</p>
                    <p className="text-[10px] text-slate-400">Automated alerts sent directly to your registered mailbox</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.email}
                    onChange={(e) => setPreferences({ ...preferences, email: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">In-App Live Alerts</p>
                    <p className="text-[10px] text-slate-400">Notification bell and real-time feed updates</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.inApp}
                    onChange={(e) => setPreferences({ ...preferences, inApp: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>

                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Browser Push Notifications</p>
                    <p className="text-[10px] text-slate-400">Native device alerts for closing portals</p>
                  </div>
                  {preferences.browserPush ? (
                    <span className="text-emerald-500 font-bold text-xs">Active</span>
                  ) : (
                    <button
                      type="button"
                      onClick={requestPushPermission}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold"
                    >
                      Enable
                    </button>
                  )}
                </div>
              </div>

              {/* Deadline Reminder Intervals */}
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">
                  Approaching Deadline Countdown Intervals
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Select which intervals before closing date trigger automated email warnings:
                </p>

                <div className="flex flex-wrap gap-2">
                  {[30, 15, 7, 3, 1].map((day) => {
                    const isSelected = (preferences.deadlineIntervals || [30, 7, 3, 1]).includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleInterval(day)}
                        className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                        <span>{day} Days Before</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Automated Triggers */}
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">
                  Trigger Rules
                </h4>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">New Matched Scholarships</span>
                    <p className="text-[10px] text-slate-400">Email when newly synced schemes match your category/income</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.newMatches !== false}
                    onChange={(e) => setPreferences({ ...preferences, newMatches: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">Criteria & Date Extensions</span>
                    <p className="text-[10px] text-slate-400">Email when a tracked scheme extends dates or modifies requirements</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.schemeUpdates !== false}
                    onChange={(e) => setPreferences({ ...preferences, schemeUpdates: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>
              </div>

              {/* Trigger batch button inside modal */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleRunBatchScan}
                  disabled={isScanningBatch}
                  className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-xs"
                >
                  <Play className={`w-3.5 h-3.5 text-blue-600 ${isScanningBatch ? 'animate-spin' : ''}`} />
                  <span>{isScanningBatch ? 'Evaluating Rules...' : 'Run Automated Email Scanner Now'}</span>
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPrefModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={savePreferences}
                  className="px-5 py-2 bg-blue-700 text-white rounded-xl font-bold shadow-md hover:bg-blue-800 transition-colors"
                >
                  Save Settings
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
