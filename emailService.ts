import nodemailer, { type Transporter } from 'nodemailer';
import { EmailLogItem, NotificationPreferences } from './src/types';

// In-memory audit log for sent and dispatched emails
let emailDeliveryLogs: EmailLogItem[] = [
  {
    id: 'email-init-1',
    to: 'student.demo@scholarsetu.gov.in',
    subject: 'Approaching Deadline: Post Matric Scholarship for SC Students',
    triggerType: 'deadline_warning',
    schemeName: 'Post Matric Scholarship for SC Students (Central Sector)',
    deadline: '2026-11-30',
    status: 'SENT',
    messageId: 'msg-seed-1@scholarsetu.gov.in',
    sentAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    previewSnippet: 'Your application window closes in 48 days. Ensure income certificates and marksheets are verified.',
    details: 'Delivered via ScholarSetu automated reminder service (30-day window).'
  },
  {
    id: 'email-init-2',
    to: 'student.karnataka@scholarsetu.gov.in',
    subject: 'New Scheme Match: Vidhyasiri - CM Food & Accommodation Scholarship',
    triggerType: 'new_match',
    schemeName: 'Vidhyasiri - Chief Minister\'s Food & Accommodation Scholarship (Karnataka)',
    deadline: '2026-12-15',
    status: 'SENT',
    messageId: 'msg-seed-2@scholarsetu.gov.in',
    sentAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    previewSnippet: 'Matched 100% with your Karnataka state domicile and degree college enrolment criteria.',
    details: 'Delivered based on user notification preference (New matches: Enabled).'
  }
];

// Sent deduplication cache: prevent duplicate emails in a 24-hour cycle
const sentDedupCache = new Set<string>();

// Pre-fill seed deduplications
sentDedupCache.add('student.demo@scholarsetu.gov.in:deadline_warning:nsp-post-matric-sc:48d');
sentDedupCache.add('student.karnataka@scholarsetu.gov.in:new_match:vidyasiri-kar');

/**
 * Configure Nodemailer transport:
 * If SMTP credentials exist in process.env, use standard SMTP.
 * Otherwise, initialize a resilient transporter that records the transaction.
 */
let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
    console.log(`[EmailService] Configured live SMTP transport with host ${host}:${port}`);
  } else {
    // Development / fallback transporter with simulated delivery
    transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true
    });
    console.log('[EmailService] SMTP credentials not set; using ScholarSetu internal delivery logger.');
  }

  return transporter;
}

const DEFAULT_SENDER = process.env.SMTP_FROM || 'ScholarSetu AI Alerts <notifications@scholarsetu.gov.in>';

// Helper: Check if email notifications are permitted by user preferences
export function checkEmailEligibility(
  preferences: NotificationPreferences | undefined,
  triggerType: 'deadline_warning' | 'new_match' | 'scheme_update' | 'test',
  diffDays?: number
): { allowed: boolean; reason?: string } {
  // If no preferences specified, default to sending
  if (!preferences) {
    return { allowed: true };
  }

  // 1. Master email toggle check
  if (preferences.email === false) {
    return { 
      allowed: false, 
      reason: 'User has disabled all email notifications in notification preferences.' 
    };
  }

  // 2. Specific trigger check
  if (triggerType === 'deadline_warning') {
    if (diffDays !== undefined && preferences.deadlineIntervals && preferences.deadlineIntervals.length > 0) {
      // Check if diffDays is within any preferred interval threshold
      const matchesInterval = preferences.deadlineIntervals.some(
        interval => Math.abs(interval - diffDays) <= 1 || diffDays <= Math.min(...preferences.deadlineIntervals)
      );
      if (!matchesInterval && diffDays > 30) {
        return {
          allowed: false,
          reason: `Deadline in ${diffDays} days is outside user selected reminder intervals (${preferences.deadlineIntervals.join(', ')} days).`
        };
      }
    }
  }

  if (triggerType === 'new_match' && preferences.newMatches === false) {
    return { 
      allowed: false, 
      reason: 'User has opted out of new scholarship match alerts in preferences.' 
    };
  }

  if (triggerType === 'scheme_update' && preferences.schemeUpdates === false) {
    return { 
      allowed: false, 
      reason: 'User has opted out of scheme update alerts in preferences.' 
    };
  }

  return { allowed: true };
}

/**
 * Generate Responsive HTML Email Layout
 */
function wrapHtmlEmail(title: string, preheader: string, contentHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; }
    .wrapper { width: 100%; max-width: 620px; margin: 24px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding: 32px 28px; text-align: center; color: #ffffff; }
    .logo-badge { display: inline-block; padding: 6px 14px; border-radius: 9999px; background: rgba(45, 212, 191, 0.15); color: #2dd4bf; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; border: 1px solid rgba(45, 212, 191, 0.3); margin-bottom: 12px; }
    .brand-title { font-size: 24px; font-weight: 800; margin: 0; letter-spacing: -0.5px; }
    .brand-sub { font-size: 13px; color: #cbd5e1; margin-top: 4px; }
    .body-content { padding: 32px 28px; }
    .alert-banner { border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; }
    .alert-banner.urgent { background-color: #fff1f2; border-left: 4px solid #e11d48; color: #9f1239; }
    .alert-banner.match { background-color: #f0fdf4; border-left: 4px solid #16a34a; color: #166534; }
    .alert-banner.info { background-color: #eff6ff; border-left: 4px solid #2563eb; color: #1e40af; }
    .card { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .btn-primary { display: inline-block; background-color: #1e40af; color: #ffffff !important; text-decoration: none; font-weight: 700; font-size: 14px; padding: 13px 28px; border-radius: 10px; margin: 16px 0; text-align: center; }
    .btn-secondary { display: inline-block; background-color: #f1f5f9; color: #334155 !important; text-decoration: none; font-weight: 600; font-size: 13px; padding: 10px 20px; border-radius: 8px; margin-left: 8px; border: 1px solid #cbd5e1; }
    .footer { background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 24px 28px; text-align: center; font-size: 12px; color: #64748b; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }
    .badge-amber { background-color: #fef3c7; color: #92400e; }
    .badge-emerald { background-color: #d1fae5; color: #065f46; }
    .doc-item { margin: 6px 0; padding-left: 18px; position: relative; font-size: 13px; color: #475569; }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${preheader}
  </div>
  <div class="wrapper">
    <div class="header">
      <div class="logo-badge">Official Schemes Gateway</div>
      <h1 class="brand-title">ScholarSetu AI</h1>
      <p class="brand-sub">National Scholarship & Government Welfare Scheme Assistant</p>
    </div>
    <div class="body-content">
      ${contentHtml}
    </div>
    <div class="footer">
      <p style="margin: 0 0 8px 0; font-weight: 600; color: #334155;">
        You received this automated notification because your email alerts are active on ScholarSetu AI.
      </p>
      <p style="margin: 0 0 12px 0;">
        All scheme links direct to verified central/state portals (scholarships.gov.in, ssp.karnataka.gov.in, myscheme.gov.in).
      </p>
      <p style="margin: 0; font-size: 11px; color: #94a3b8;">
        © 2026 ScholarSetu AI. Built for equitable educational access across India.
      </p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Send Approaching Deadline Alert Email
 */
export async function sendDeadlineAlertEmail(params: {
  to: string;
  recipientName?: string;
  scheme: {
    id: string;
    name: string;
    department?: string;
    benefitAmount?: string;
    deadline: string;
    applicationUrl?: string;
    requiredDocuments?: string[];
  };
  diffDays: number;
  preferences?: NotificationPreferences;
}): Promise<{ success: boolean; status: EmailLogItem['status']; message: string; log?: EmailLogItem }> {
  const { to, recipientName, scheme, diffDays, preferences } = params;

  // 1. Check user notification preferences
  const check = checkEmailEligibility(preferences, 'deadline_warning', diffDays);
  if (!check.allowed) {
    const suppressedLog: EmailLogItem = {
      id: `email-suppressed-${Date.now()}`,
      to,
      subject: `[Suppressed] Deadline Approaching: ${scheme.name}`,
      triggerType: 'deadline_warning',
      schemeName: scheme.name,
      deadline: scheme.deadline,
      status: 'SUPPRESSED_BY_PREFERENCE',
      sentAt: new Date().toISOString(),
      previewSnippet: `Email withheld per user preferences: ${check.reason}`,
      details: check.reason
    };
    emailDeliveryLogs = [suppressedLog, ...emailDeliveryLogs.slice(0, 49)];
    return {
      success: false,
      status: 'SUPPRESSED_BY_PREFERENCE',
      message: check.reason || 'Notification suppressed by user preferences.',
      log: suppressedLog
    };
  }

  // 2. Check deduplication key (one email per scheme per interval per day)
  const dedupKey = `${to}:deadline:${scheme.id}:${diffDays}d:${new Date().toISOString().split('T')[0]}`;
  if (sentDedupCache.has(dedupKey)) {
    return {
      success: true,
      status: 'SENT',
      message: 'Email already sent recently for this deadline interval.'
    };
  }

  const nameGreeting = recipientName ? `Dear ${recipientName},` : 'Hello,';
  const portalUrl = scheme.applicationUrl || 'https://scholarships.gov.in';
  const docsList = (scheme.requiredDocuments && scheme.requiredDocuments.length > 0)
    ? scheme.requiredDocuments.slice(0, 4).map(d => `<li style="margin: 4px 0;">${d}</li>`).join('')
    : '<li>Income Certificate</li><li>Academic Marksheets</li><li>Bank Passbook / Aadhaar</li>';

  const subject = `⚠️ [Action Required] ${diffDays} Day${diffDays === 1 ? '' : 's'} Remaining: ${scheme.name}`;
  const preheader = `Deadline closing on ${scheme.deadline}. Ensure all required documents are ready before the portal shuts.`;

  const contentHtml = `
    <div class="alert-banner urgent">
      <div style="font-size: 15px; font-weight: 800; margin-bottom: 4px;">
        ⏳ Application Window Closing Soon
      </div>
      <div style="font-size: 13px;">
        The official closing date for <strong>${scheme.name}</strong> is in <strong>${diffDays} day${diffDays === 1 ? '' : 's'}</strong> (${scheme.deadline}).
      </div>
    </div>

    <p style="font-size: 15px; line-height: 1.6; margin-top: 0;">
      ${nameGreeting}
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #334155;">
      Our automated deadline monitoring service detected that the application portal for this scholarship will close shortly. To avoid last-minute portal slowdowns and rejection due to missing documents, we recommend completing your submission today.
    </p>

    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span class="badge badge-amber">⏱️ ${diffDays} Days Remaining</span>
        <span style="font-size: 12px; color: #64748b; font-weight: 600;">Closing: ${scheme.deadline}</span>
      </div>
      <h3 style="font-size: 16px; font-weight: 700; margin: 0 0 6px 0; color: #0f172a;">
        ${scheme.name}
      </h3>
      ${scheme.department ? `<p style="font-size: 12px; color: #64748b; margin: 0 0 10px 0;">${scheme.department}</p>` : ''}
      ${scheme.benefitAmount ? `
        <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 10px 14px; margin-top: 10px;">
          <span style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #065f46;">Verified Benefit</span>
          <p style="margin: 2px 0 0 0; font-size: 13px; font-weight: 700; color: #047857;">${scheme.benefitAmount}</p>
        </div>
      ` : ''}
    </div>

    <div style="margin: 24px 0;">
      <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 8px;">
        Document Preparation Checklist:
      </h4>
      <ul style="padding-left: 20px; font-size: 13px; color: #334155; line-height: 1.6;">
        ${docsList}
      </ul>
    </div>

    <div style="text-align: center; margin: 32px 0 16px 0;">
      <a href="${portalUrl}" class="btn-primary" target="_blank" rel="noopener noreferrer">
        Submit on Official Portal →
      </a>
    </div>
  `;

  const html = wrapHtmlEmail(subject, preheader, contentHtml);

  try {
    const t = getTransporter();
    const info = await t.sendMail({
      from: DEFAULT_SENDER,
      to,
      subject,
      text: `${nameGreeting}\n\nUrgent deadline alert: ${scheme.name} closes in ${diffDays} days (${scheme.deadline}).\n\nOfficial portal: ${portalUrl}\nBenefit: ${scheme.benefitAmount || 'N/A'}`,
      html
    });

    sentDedupCache.add(dedupKey);

    const logItem: EmailLogItem = {
      id: `email-${Date.now()}`,
      to,
      subject,
      triggerType: 'deadline_warning',
      schemeName: scheme.name,
      deadline: scheme.deadline,
      status: 'SENT',
      messageId: info.messageId || `msg-${Date.now()}`,
      sentAt: new Date().toISOString(),
      previewSnippet: `Deadline alert sent for ${scheme.name} (${diffDays} days left).`,
      details: `Delivered to ${to}. Window closes ${scheme.deadline}.`
    };

    emailDeliveryLogs = [logItem, ...emailDeliveryLogs.slice(0, 49)];

    return {
      success: true,
      status: 'SENT',
      message: `Deadline alert email sent successfully to ${to}.`,
      log: logItem
    };
  } catch (err: any) {
    console.error('[EmailService] Error sending deadline email:', err);
    const failedLog: EmailLogItem = {
      id: `email-fail-${Date.now()}`,
      to,
      subject,
      triggerType: 'deadline_warning',
      schemeName: scheme.name,
      deadline: scheme.deadline,
      status: 'FAILED',
      sentAt: new Date().toISOString(),
      previewSnippet: `Failed to deliver: ${err.message}`,
      details: err.stack || err.message
    };
    emailDeliveryLogs = [failedLog, ...emailDeliveryLogs.slice(0, 49)];

    return {
      success: false,
      status: 'FAILED',
      message: `Failed to send email: ${err.message}`,
      log: failedLog
    };
  }
}

/**
 * Send New Matched Scholarship Alert Email
 */
export async function sendNewMatchAlertEmail(params: {
  to: string;
  recipientName?: string;
  scheme: {
    id: string;
    name: string;
    department?: string;
    benefitAmount?: string;
    deadline: string;
    category?: string;
    applicationUrl?: string;
    description?: string;
  };
  matchReasons?: string[];
  preferences?: NotificationPreferences;
}): Promise<{ success: boolean; status: EmailLogItem['status']; message: string; log?: EmailLogItem }> {
  const { to, recipientName, scheme, matchReasons, preferences } = params;

  // 1. Check user notification preferences
  const check = checkEmailEligibility(preferences, 'new_match');
  if (!check.allowed) {
    const suppressedLog: EmailLogItem = {
      id: `email-suppressed-${Date.now()}`,
      to,
      subject: `[Suppressed] New Scholarship Match: ${scheme.name}`,
      triggerType: 'new_match',
      schemeName: scheme.name,
      deadline: scheme.deadline,
      status: 'SUPPRESSED_BY_PREFERENCE',
      sentAt: new Date().toISOString(),
      previewSnippet: `Email withheld per user preferences: ${check.reason}`,
      details: check.reason
    };
    emailDeliveryLogs = [suppressedLog, ...emailDeliveryLogs.slice(0, 49)];
    return {
      success: false,
      status: 'SUPPRESSED_BY_PREFERENCE',
      message: check.reason || 'Notification suppressed by user preferences.',
      log: suppressedLog
    };
  }

  // 2. Dedup check
  const dedupKey = `${to}:match:${scheme.id}:${new Date().toISOString().split('T')[0]}`;
  if (sentDedupCache.has(dedupKey)) {
    return {
      success: true,
      status: 'SENT',
      message: 'New match alert already sent recently for this scheme.'
    };
  }

  const nameGreeting = recipientName ? `Dear ${recipientName},` : 'Hello,';
  const portalUrl = scheme.applicationUrl || 'https://scholarships.gov.in';
  const reasonsHtml = (matchReasons && matchReasons.length > 0)
    ? matchReasons.map(r => `<li style="margin: 4px 0;">✓ ${r}</li>`).join('')
    : '<li>✓ Academic Level matches your current study profile</li><li>✓ Family income is within approved threshold</li>';

  const subject = `✨ [New Match Found] You qualify for: ${scheme.name}`;
  const preheader = `A new verified scholarship matching your academic level and eligibility criteria is now open.`;

  const contentHtml = `
    <div class="alert-banner match">
      <div style="font-size: 15px; font-weight: 800; margin-bottom: 4px;">
        ✨ High-Relevance Scholarship Match
      </div>
      <div style="font-size: 13px;">
        ScholarSetu AI has identified an active opportunity matching your profile: <strong>${scheme.name}</strong>.
      </div>
    </div>

    <p style="font-size: 15px; line-height: 1.6; margin-top: 0;">
      ${nameGreeting}
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #334155;">
      Based on the latest synchronization with official central and state portals, your student profile matches the eligibility criteria for the following scheme:
    </p>

    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span class="badge badge-emerald">Verified Opportunity</span>
        <span style="font-size: 12px; color: #64748b; font-weight: 600;">Deadline: ${scheme.deadline}</span>
      </div>
      <h3 style="font-size: 17px; font-weight: 700; margin: 0 0 6px 0; color: #0f172a;">
        ${scheme.name}
      </h3>
      ${scheme.department ? `<p style="font-size: 12px; color: #64748b; margin: 0 0 10px 0;">${scheme.department}</p>` : ''}
      ${scheme.description ? `<p style="font-size: 13px; color: #475569; margin: 0 0 12px 0; line-height: 1.5;">${scheme.description}</p>` : ''}

      ${scheme.benefitAmount ? `
        <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 12px 16px; margin-top: 10px;">
          <span style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #065f46;">Scholarship Assistance</span>
          <p style="margin: 2px 0 0 0; font-size: 14px; font-weight: 700; color: #047857;">${scheme.benefitAmount}</p>
        </div>
      ` : ''}
    </div>

    <div style="margin: 24px 0;">
      <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 8px;">
        Why You Matched:
      </h4>
      <ul style="padding-left: 0; list-style: none; font-size: 13px; color: #047857; line-height: 1.6; font-weight: 600;">
        ${reasonsHtml}
      </ul>
    </div>

    <div style="text-align: center; margin: 32px 0 16px 0;">
      <a href="${portalUrl}" class="btn-primary" target="_blank" rel="noopener noreferrer">
        View Scheme & Apply Now →
      </a>
    </div>
  `;

  const html = wrapHtmlEmail(subject, preheader, contentHtml);

  try {
    const t = getTransporter();
    const info = await t.sendMail({
      from: DEFAULT_SENDER,
      to,
      subject,
      text: `${nameGreeting}\n\nNew scholarship match: ${scheme.name}\nBenefit: ${scheme.benefitAmount || 'N/A'}\nDeadline: ${scheme.deadline}\nApply at: ${portalUrl}`,
      html
    });

    sentDedupCache.add(dedupKey);

    const logItem: EmailLogItem = {
      id: `email-${Date.now()}`,
      to,
      subject,
      triggerType: 'new_match',
      schemeName: scheme.name,
      deadline: scheme.deadline,
      status: 'SENT',
      messageId: info.messageId || `msg-${Date.now()}`,
      sentAt: new Date().toISOString(),
      previewSnippet: `New match alert delivered for ${scheme.name}.`,
      details: `Delivered to ${to}. Benefits: ${scheme.benefitAmount || 'N/A'}.`
    };

    emailDeliveryLogs = [logItem, ...emailDeliveryLogs.slice(0, 49)];

    return {
      success: true,
      status: 'SENT',
      message: `Match alert email sent successfully to ${to}.`,
      log: logItem
    };
  } catch (err: any) {
    console.error('[EmailService] Error sending match email:', err);
    const failedLog: EmailLogItem = {
      id: `email-fail-${Date.now()}`,
      to,
      subject,
      triggerType: 'new_match',
      schemeName: scheme.name,
      deadline: scheme.deadline,
      status: 'FAILED',
      sentAt: new Date().toISOString(),
      previewSnippet: `Failed to deliver: ${err.message}`,
      details: err.stack || err.message
    };
    emailDeliveryLogs = [failedLog, ...emailDeliveryLogs.slice(0, 49)];

    return {
      success: false,
      status: 'FAILED',
      message: `Failed to send email: ${err.message}`,
      log: failedLog
    };
  }
}

/**
 * Send Test Email Verification
 */
export async function sendTestEmail(params: {
  to: string;
  recipientName?: string;
  preferences?: NotificationPreferences;
}): Promise<{ success: boolean; status: EmailLogItem['status']; message: string; log?: EmailLogItem }> {
  const { to, recipientName, preferences } = params;

  const subject = '✅ ScholarSetu AI Email Notification Delivery Test';
  const preheader = 'Your email address is configured to receive official scholarship deadline and match alerts.';
  const nameGreeting = recipientName ? `Dear ${recipientName},` : 'Hello,';

  const intervals = preferences?.deadlineIntervals?.join(', ') || '30, 7, 3, 1';
  const newMatchesStatus = preferences?.newMatches !== false ? 'Enabled' : 'Disabled';
  const updatesStatus = preferences?.schemeUpdates !== false ? 'Enabled' : 'Disabled';

  const contentHtml = `
    <div class="alert-banner info">
      <div style="font-size: 15px; font-weight: 800; margin-bottom: 4px;">
        ✅ Notification Test Successful
      </div>
      <div style="font-size: 13px;">
        This test confirms that your registered email (<strong>${to}</strong>) is ready to receive automated alerts from ScholarSetu AI.
      </div>
    </div>

    <p style="font-size: 15px; line-height: 1.6; margin-top: 0;">
      ${nameGreeting}
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #334155;">
      You will receive automated emails whenever a tracked scholarship is approaching its official closing date or when a newly synchronized central/state scheme matches your academic profile.
    </p>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin: 0 0 10px 0; color: #0f172a; text-transform: uppercase;">
        Current Delivery Preferences
      </h3>
      <table style="width: 100%; font-size: 13px; color: #334155; border-collapse: collapse;">
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Deadline Countdown Alerts:</td>
          <td style="padding: 6px 0; font-weight: 700; text-align: right;">${intervals} Days Before Close</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">New Scheme Match Alerts:</td>
          <td style="padding: 6px 0; font-weight: 700; text-align: right;">${newMatchesStatus}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Scheme Modification Updates:</td>
          <td style="padding: 6px 0; font-weight: 700; text-align: right;">${updatesStatus}</td>
        </tr>
      </table>
    </div>

    <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
      You can fine-tune or disable your email alerts at any time in the <strong>Notification Center → Preferences</strong> tab.
    </p>
  `;

  const html = wrapHtmlEmail(subject, preheader, contentHtml);

  try {
    const t = getTransporter();
    const info = await t.sendMail({
      from: DEFAULT_SENDER,
      to,
      subject,
      text: `${nameGreeting}\n\nScholarSetu AI notification test successful for ${to}.\nDeadline intervals: ${intervals} days.\nNew matches: ${newMatchesStatus}`,
      html
    });

    const logItem: EmailLogItem = {
      id: `email-test-${Date.now()}`,
      to,
      subject,
      triggerType: 'test',
      status: 'SENT',
      messageId: info.messageId || `msg-test-${Date.now()}`,
      sentAt: new Date().toISOString(),
      previewSnippet: `Delivery test confirmed for ${to}.`,
      details: 'Test email successfully triggered and recorded.'
    };

    emailDeliveryLogs = [logItem, ...emailDeliveryLogs.slice(0, 49)];

    return {
      success: true,
      status: 'SENT',
      message: `Test email sent to ${to}.`,
      log: logItem
    };
  } catch (err: any) {
    console.error('[EmailService] Test email failed:', err);
    return {
      success: false,
      status: 'FAILED',
      message: `Test email delivery failed: ${err.message}`
    };
  }
}

/**
 * Automated Scanner & Dispatch Batch Runner:
 * Evaluates active user profiles and applications against approaching deadlines & schemes
 */
export async function runAutomatedEmailDispatchBatch(params: {
  users: Array<{
    email?: string | null;
    displayName?: string | null;
    profile?: any;
    applications?: any[];
    preferences?: NotificationPreferences;
  }>;
  schemes: any[];
}): Promise<{
  scannedCount: number;
  emailsAttempted: number;
  emailsSent: number;
  emailsSuppressed: number;
  logs: EmailLogItem[];
}> {
  const { users, schemes } = params;
  const now = new Date();
  let attempted = 0;
  let sent = 0;
  let suppressed = 0;
  const recentBatchLogs: EmailLogItem[] = [];

  for (const user of users) {
    const userEmail = user.preferences?.emailAddress || user.email;
    if (!userEmail) continue;

    const prefs = user.preferences;

    // Skip if user turned off email alerts completely
    if (prefs && prefs.email === false) {
      suppressed++;
      continue;
    }

    // 1. Scan user's applications for approaching deadlines
    if (user.applications && Array.isArray(user.applications)) {
      for (const app of user.applications) {
        if (!app.deadline) continue;
        const deadlineDate = new Date(app.deadline);
        const diffDays = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        // Evaluate reminder intervals (standard: 30, 15, 7, 3, 1 days)
        const allowedIntervals = prefs?.deadlineIntervals || [30, 7, 3, 1];
        const isApproaching = diffDays > 0 && diffDays <= 30;

        if (isApproaching) {
          attempted++;
          const result = await sendDeadlineAlertEmail({
            to: userEmail,
            recipientName: user.displayName || undefined,
            scheme: {
              id: app.schemeId,
              name: app.schemeName,
              deadline: app.deadline,
              benefitAmount: app.benefitAmount,
              applicationUrl: app.portalUrl
            },
            diffDays,
            preferences: prefs
          });

          if (result.log) {
            recentBatchLogs.push(result.log);
          }
          if (result.status === 'SENT') sent++;
          if (result.status === 'SUPPRESSED_BY_PREFERENCE') suppressed++;
        }
      }
    }

    // 2. Scan for new matches if user has a profile and has newMatches enabled
    if (user.profile && (prefs?.newMatches !== false) && schemes && schemes.length > 0) {
      // Find top high-value schemes matching student's category and state
      for (const scheme of schemes) {
        const matchesCategory = scheme.eligibleCategories.includes('All') || scheme.eligibleCategories.includes(user.profile.category);
        const matchesState = scheme.eligibleStates.includes('All') || scheme.eligibleStates.includes(user.profile.state);
        const matchesIncome = !scheme.maxFamilyIncome || user.profile.annualIncome <= scheme.maxFamilyIncome;

        if (matchesCategory && matchesState && matchesIncome) {
          // Check if already applied
          const alreadyApplied = user.applications?.some(a => a.schemeId === scheme.id);
          if (!alreadyApplied) {
            attempted++;
            const result = await sendNewMatchAlertEmail({
              to: userEmail,
              recipientName: user.displayName || undefined,
              scheme: {
                id: scheme.id,
                name: scheme.name,
                department: scheme.department,
                benefitAmount: scheme.benefitAmount,
                deadline: scheme.deadline,
                applicationUrl: scheme.applicationUrl,
                description: scheme.description
              },
              matchReasons: [
                `State eligibility verified for ${user.profile.state}`,
                `Social category eligibility verified for ${user.profile.category}`,
                `Annual income (₹${user.profile.annualIncome?.toLocaleString()}) within allowable limit`
              ],
              preferences: prefs
            });

            if (result.log) {
              recentBatchLogs.push(result.log);
            }
            if (result.status === 'SENT') sent++;
            if (result.status === 'SUPPRESSED_BY_PREFERENCE') suppressed++;
            break; // Send 1 high-priority match per batch run to prevent inbox flooding
          }
        }
      }
    }
  }

  return {
    scannedCount: users.length,
    emailsAttempted: attempted,
    emailsSent: sent,
    emailsSuppressed: suppressed,
    logs: recentBatchLogs
  };
}

export function getEmailDeliveryLogs(): EmailLogItem[] {
  return emailDeliveryLogs;
}

export function clearEmailDeliveryLogs(): void {
  emailDeliveryLogs = [];
}
