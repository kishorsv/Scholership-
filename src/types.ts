import { Scheme } from './data/schemes';
import { UserProfile } from './utils/eligibilityEngine';

export type UserRole = 'student' | 'admin';

export type ApplicationStatus = 
  | 'Interested' 
  | 'Preparing' 
  | 'Preparing Documents'
  | 'Ready to Apply' 
  | 'Submitted' 
  | 'Submitted Externally'
  | 'Under Review' 
  | 'Approved' 
  | 'Rejected';

export interface ApplicationChecklistItem {
  id: string;
  task: string;
  completed: boolean;
}

export interface ApplicationItem {
  id: string;
  userId?: string;
  schemeId: string;
  schemeName: string;
  category?: string;
  status: ApplicationStatus;
  applicationNumber?: string;
  notes?: string;
  deadline?: string;
  submittedAt?: string;
  benefitAmount?: string;
  portalUrl?: string;
  checklist?: ApplicationChecklistItem[];
  createdAt?: string;
  updatedAt: string;
}

export type NotificationCategory = 
  | 'new_match' 
  | 'deadline_warning' 
  | 'eligibility_update' 
  | 'document_reminder' 
  | 'saved_scheme_update' 
  | 'system';

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  schemeId?: string;
  schemeName?: string;
  isRead: boolean;
  dedupKey: string;
  actionUrl?: string;
  createdAt: string;
}

export interface NotificationPreferences {
  inApp: boolean;
  email: boolean;
  browserPush: boolean;
  deadlineIntervals: number[]; // e.g. [30, 7, 3, 1]
  newMatches: boolean;
  schemeUpdates: boolean;
  weeklyDigest: boolean;
  quietHoursEnabled: boolean;
  timeZone: string;
  emailAddress?: string;
}

export interface EmailLogItem {
  id: string;
  to: string;
  subject: string;
  triggerType: 'deadline_warning' | 'new_match' | 'test' | 'scheme_update';
  schemeName?: string;
  deadline?: string;
  status: 'SENT' | 'SIMULATED' | 'FAILED' | 'SUPPRESSED_BY_PREFERENCE';
  messageId?: string;
  sentAt: string;
  previewSnippet: string;
  details?: string;
}

export interface EmailDispatchReport {
  timestamp: string;
  scannedCount: number;
  emailsAttempted: number;
  emailsSent: number;
  emailsSuppressed: number;
  logs: EmailLogItem[];
}

export interface SyncLog {
  id: string;
  sourceName: string;
  status: 'SUCCESS' | 'FAILED' | 'WARNING';
  schemesChecked: number;
  changesDetected: number;
  details: string;
  timestamp: string;
}

export interface SyncStatus {
  lastSync: string;
  status: 'ONLINE' | 'SYNCING' | 'WARNING';
  sources: {
    name: string;
    url: string;
    lastChecked: string;
    status: 'ACTIVE' | 'SLOW' | 'UNAVAILABLE';
    totalSchemes: number;
  }[];
  recentLogs: SyncLog[];
}

export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  profile?: UserProfile;
  savedSchemeIds: string[];
  applications: ApplicationItem[];
  documents: DocumentItem[];
  notifications?: NotificationItem[];
  preferences?: NotificationPreferences;
}

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  status: 'Verified' | 'Pending Review' | 'Required';
  url?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
