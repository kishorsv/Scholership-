import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, Clock, Award, RefreshCcw, Info, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationItem } from '../types';
import { db, collection, onSnapshot, doc, updateDoc } from '../firebase';
import { Scheme } from '../data/schemes';

interface NotificationBellProps {
  schemes: Scheme[];
  onOpenCenter: () => void;
  onSelectScheme?: (scheme: Scheme) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ 
  schemes, 
  onOpenCenter, 
  onSelectScheme 
}) => {
  const { currentUser, userData, isGuest } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen to notifications
  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      return;
    }

    if (isGuest) {
      fetch('/api/notifications/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: userData?.profile,
          applications: userData?.applications
        })
      })
      .then(r => r.json())
      .then(d => setNotifications(d.notifications || []))
      .catch(() => {});
      return;
    }

    try {
      const notifsCol = collection(db, 'users', currentUser.uid, 'notifications');
      const unsubscribe = onSnapshot(notifsCol, (snapshot) => {
        const loaded: NotificationItem[] = [];
        snapshot.forEach((snap) => {
          loaded.push({ id: snap.id, ...snap.data() } as NotificationItem);
        });
        setNotifications(loaded.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      });
      return () => unsubscribe();
    } catch (e) {
      console.error(e);
    }
  }, [currentUser, isGuest, userData]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    if (!isGuest && currentUser) {
      try {
        const nRef = doc(db, 'users', currentUser.uid, 'notifications', id);
        await updateDoc(nRef, { isRead: true });
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 sm:p-2.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/80 dark:border-slate-800 transition-colors relative text-slate-600 dark:text-slate-300"
        title="Live Notifications"
        aria-label="Notification center"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs animate-in zoom-in-50">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          
          {/* Popover Header */}
          <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="font-extrabold text-xs sm:text-sm text-slate-950 dark:text-white">Live Notifications</h4>
              <p className="text-[10px] text-slate-400">
                {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
              </p>
            </div>
            <button
              onClick={() => { onOpenCenter(); setIsOpen(false); }}
              className="text-[11px] font-bold text-blue-600 dark:text-teal-400 hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Notification Items */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No notifications right now.
              </div>
            ) : (
              notifications.slice(0, 4).map((n) => {
                const matchedScheme = n.schemeId ? schemes.find(s => s.id === n.schemeId) : null;
                return (
                  <div
                    key={n.id}
                    onClick={() => {
                      if (matchedScheme && onSelectScheme) {
                        onSelectScheme(matchedScheme);
                      } else {
                        onOpenCenter();
                      }
                      setIsOpen(false);
                    }}
                    className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors flex items-start justify-between gap-3 ${
                      !n.isRead ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">
                        {n.category === 'deadline_warning' && <Clock className="w-4 h-4 text-amber-500" />}
                        {n.category === 'new_match' && <Award className="w-4 h-4 text-emerald-500" />}
                        {n.category === 'saved_scheme_update' && <RefreshCcw className="w-4 h-4 text-blue-500" />}
                        {n.category === 'system' && <Info className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <p className={`text-xs font-bold truncate ${!n.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                          {n.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug">
                          {n.message}
                        </p>
                      </div>
                    </div>

                    {!n.isRead && (
                      <button
                        onClick={(e) => markAsRead(n.id, e)}
                        className="text-slate-400 hover:text-blue-600 p-1 rounded shrink-0"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Action */}
          <div className="pt-2 px-3 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => { onOpenCenter(); setIsOpen(false); }}
              className="w-full py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-2xl transition-colors text-center"
            >
              Open Full Notification Center
            </button>
          </div>

        </div>
      )}
    </div>
  );
};
