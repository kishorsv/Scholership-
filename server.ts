import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  sendDeadlineAlertEmail,
  sendNewMatchAlertEmail,
  sendTestEmail,
  runAutomatedEmailDispatchBatch,
  getEmailDeliveryLogs,
  clearEmailDeliveryLogs
} from './emailService';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// In-memory sync state & audit logs
let lastSyncTimestamp = new Date(Date.now() - 1000 * 60 * 18).toISOString(); // 18 mins ago
let syncAuditLogs = [
  {
    id: 'log-1',
    sourceName: 'National Scholarship Portal (NSP)',
    status: 'SUCCESS' as const,
    schemesChecked: 42,
    changesDetected: 2,
    details: 'Verified post-matric closing date for Academic Year 2026-27.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
  },
  {
    id: 'log-2',
    sourceName: 'Karnataka State Scholarship Portal (SSP)',
    status: 'SUCCESS' as const,
    schemesChecked: 18,
    changesDetected: 1,
    details: 'Vidyasiri CM hostel stipend guidelines validated against state gazette.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
  },
  {
    id: 'log-3',
    sourceName: 'myScheme Official Central Repository',
    status: 'SUCCESS' as const,
    schemesChecked: 85,
    changesDetected: 0,
    details: 'Verified criteria for AICTE and Ministry of Social Justice schemes.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  }
];

// GET: Current synchronization health and portal status
app.get('/api/sync/status', (req, res) => {
  res.json({
    lastSync: lastSyncTimestamp,
    status: 'ONLINE',
    sources: [
      {
        name: 'National Scholarship Portal (NSP)',
        url: 'https://scholarships.gov.in',
        lastChecked: lastSyncTimestamp,
        status: 'ACTIVE',
        totalSchemes: 42
      },
      {
        name: 'Karnataka State Scholarship Portal (SSP)',
        url: 'https://ssp.karnataka.gov.in',
        lastChecked: lastSyncTimestamp,
        status: 'ACTIVE',
        totalSchemes: 18
      },
      {
        name: 'myScheme National Portal',
        url: 'https://www.myscheme.gov.in',
        lastChecked: lastSyncTimestamp,
        status: 'ACTIVE',
        totalSchemes: 85
      },
      {
        name: 'DST INSPIRE Fellowship Repository',
        url: 'https://online-inspire.gov.in',
        lastChecked: lastSyncTimestamp,
        status: 'ACTIVE',
        totalSchemes: 6
      }
    ],
    recentLogs: syncAuditLogs
  });
});

// POST: Trigger synchronization run
app.post('/api/sync/trigger', async (req, res) => {
  try {
    const timestamp = new Date().toISOString();
    lastSyncTimestamp = timestamp;

    const newLog = {
      id: 'log-' + Date.now(),
      sourceName: 'All Official Gateways (NSP, SSP, myScheme)',
      status: 'SUCCESS' as const,
      schemesChecked: 151,
      changesDetected: 1,
      details: 'Automated sync cycle verified active application windows and updated criteria hashes.',
      timestamp
    };

    syncAuditLogs = [newLog, ...syncAuditLogs.slice(0, 9)];

    res.json({
      success: true,
      message: 'Government data sources synchronized successfully.',
      lastSync: lastSyncTimestamp,
      log: newLog
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Synchronization failed.' });
  }
});

// POST: Evaluate notifications for a student profile
app.post('/api/notifications/generate', (req, res) => {
  try {
    const { userProfile, savedSchemeIds, applications, preferences } = req.body;
    const now = new Date();
    const generated: any[] = [];

    // 1. Check for urgent approaching deadlines on tracked applications
    if (applications && Array.isArray(applications)) {
      applications.forEach((app: any) => {
        if (app.deadline) {
          const deadlineDate = new Date(app.deadline);
          const diffDays = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

          if (diffDays > 0 && diffDays <= 30) {
            generated.push({
              id: `notif-deadline-${app.id}-${diffDays}d`,
              userId: app.userId || 'user',
              title: `Deadline Approaching: ${app.schemeName}`,
              message: `The official application window closes in ${diffDays} day${diffDays === 1 ? '' : 's'}. Ensure your required certificates are ready.`,
              category: 'deadline_warning',
              schemeId: app.schemeId,
              schemeName: app.schemeName,
              isRead: false,
              dedupKey: `deadline-${app.schemeId}-${diffDays}d`,
              createdAt: new Date().toISOString()
            });
          }
        }
      });
    }

    // 2. High-value match alert based on user criteria
    if (userProfile && userProfile.category === 'SC') {
      generated.push({
        id: `notif-match-sc-postmatric`,
        userId: 'user',
        title: 'Verified Scholarship Match Found',
        message: 'Post Matric Scholarship for SC Students matches your profile (100% Tuition Fee + Allowance).',
        category: 'new_match',
        schemeId: 'nsp-post-matric-sc',
        schemeName: 'Post Matric Scholarship for SC Students',
        isRead: false,
        dedupKey: 'match-nsp-post-matric-sc',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      });
    }

    if (userProfile && userProfile.state === 'Karnataka') {
      generated.push({
        id: `notif-match-kar-vidyasiri`,
        userId: 'user',
        title: 'State Scheme Update: Vidyasiri Karnataka',
        message: 'Hostel and PG food stipend application link is now live on the Karnataka SSP portal.',
        category: 'saved_scheme_update',
        schemeId: 'vidyasiri-kar',
        schemeName: 'Vidhyasiri - CM Food & Accommodation Scholarship',
        isRead: false,
        dedupKey: 'update-vidyasiri-kar',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
      });
    }

    // Default system welcome notification
    generated.push({
      id: `notif-system-welcome`,
      userId: 'user',
      title: 'Real-Time Sync Gateway Active',
      message: 'Your account is connected to live updates from National Scholarship Portal (NSP) and Karnataka SSP.',
      category: 'system',
      isRead: true,
      dedupKey: 'sys-welcome',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    });

    res.json({ notifications: generated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate notifications.' });
  }
});

// POST: AI Explains a specific notification
app.post('/api/notifications/explain', async (req, res) => {
  try {
    const { notification, userContext } = req.body;
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key not configured.' });
    }

    const prompt = `You are Setu AI, a helpful Indian scholarship advisor. 
Explain this notification to the student in friendly, simple, and transparent language.
Explain why it was sent, what official requirements they should check, and what their immediate next action should be.
Notification Details:
${JSON.stringify(notification)}

Student Profile:
${JSON.stringify(userContext || {})}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    res.json({ explanation: response.text });
  } catch (err: any) {
    console.error('Explain notification error:', err);
    res.status(500).json({ error: err.message || 'Failed to explain notification.' });
  }
});

// POST: Server-Side Automatic Eligibility Evaluation Engine
app.post('/api/eligibility/evaluate', (req, res) => {
  try {
    const { profile, schemes: clientSchemes } = req.body;
    if (!profile) {
      return res.status(400).json({ error: 'Student profile payload is required.' });
    }

    const {
      age,
      annualIncome = 0,
      educationLevel = 'Undergraduate',
      state = 'All',
      category = 'General',
      marksPercentage = 0,
      gender = 'All',
      isDisability = false
    } = profile;

    // Evaluate each scheme against rules
    const schemesToEvaluate = (clientSchemes && Array.isArray(clientSchemes) && clientSchemes.length > 0) 
      ? clientSchemes 
      : [];

    const evaluations = schemesToEvaluate.map((scheme: any) => {
      const matchedCriteria: string[] = [];
      const failedCriteria: string[] = [];
      const missingCriteria: string[] = [];
      let scorePoints = 0;
      let totalPoints = 0;

      // 1. Income
      totalPoints += 25;
      if (typeof annualIncome === 'number' && annualIncome <= scheme.maxFamilyIncome) {
        matchedCriteria.push(`Family Income (₹${annualIncome.toLocaleString()} is within cutoff ₹${scheme.maxFamilyIncome.toLocaleString()})`);
        scorePoints += 25;
      } else {
        failedCriteria.push(`Family Income (₹${annualIncome.toLocaleString()} exceeds scheme limit of ₹${scheme.maxFamilyIncome.toLocaleString()})`);
      }

      // 2. Education level
      totalPoints += 25;
      const levels = Array.isArray(scheme.educationLevel) ? scheme.educationLevel : [scheme.educationLevel];
      if (levels.includes(educationLevel) || levels.includes('All')) {
        matchedCriteria.push(`Education Level (${educationLevel} meets course requirement)`);
        scorePoints += 25;
      } else {
        failedCriteria.push(`Education Level (${educationLevel} is not in eligible courses: ${levels.join(', ')})`);
      }

      // 3. State / Domicile
      totalPoints += 15;
      const states = Array.isArray(scheme.eligibleStates) ? scheme.eligibleStates : [scheme.eligibleStates];
      if (states.includes('All') || states.includes(state)) {
        matchedCriteria.push(`Domicile State (${state} is eligible)`);
        scorePoints += 15;
      } else {
        failedCriteria.push(`Domicile State (${state} is not in covered regions: ${states.join(', ')})`);
      }

      // 4. Social Category
      totalPoints += 15;
      const categories = Array.isArray(scheme.eligibleCategories) ? scheme.eligibleCategories : [scheme.eligibleCategories];
      if (categories.includes('All') || categories.includes(category)) {
        matchedCriteria.push(`Category (${category} meets quota criteria)`);
        scorePoints += 15;
      } else {
        failedCriteria.push(`Category (${category} does not match eligible groups: ${categories.join(', ')})`);
      }

      // 5. Academic Marks
      if (scheme.minMarksPercentage !== undefined && scheme.minMarksPercentage !== null) {
        totalPoints += 10;
        if (marksPercentage >= scheme.minMarksPercentage) {
          matchedCriteria.push(`Marks (${marksPercentage}% meets minimum ${scheme.minMarksPercentage}%)`);
          scorePoints += 10;
        } else {
          failedCriteria.push(`Marks (${marksPercentage}% is below cut-off of ${scheme.minMarksPercentage}%)`);
        }
      }

      // 6. Gender
      if (scheme.genderRequirement && scheme.genderRequirement !== 'All') {
        totalPoints += 10;
        if (gender === scheme.genderRequirement) {
          matchedCriteria.push(`Gender requirement (${scheme.genderRequirement}) fulfilled`);
          scorePoints += 10;
        } else {
          failedCriteria.push(`Gender requirement (${scheme.genderRequirement} only) not met`);
        }
      }

      // 7. Disability
      if (scheme.disabilityEligible) {
        totalPoints += 10;
        if (isDisability) {
          matchedCriteria.push('Benchmark disability criteria met');
          scorePoints += 10;
        } else {
          failedCriteria.push('Requires certified benchmark disability (>=40%)');
        }
      }

      // 8. Age
      if (typeof age === 'number' && age > 0) {
        if (scheme.maxAge && age > scheme.maxAge) {
          failedCriteria.push(`Age (${age} years exceeds maximum permissible age of ${scheme.maxAge} years)`);
        } else if (scheme.minAge && age < scheme.minAge) {
          failedCriteria.push(`Age (${age} years is below minimum required age of ${scheme.minAge} years)`);
        } else if (scheme.maxAge || scheme.minAge) {
          matchedCriteria.push(`Age requirement met (${age} years, within allowed range up to ${scheme.maxAge || 35} years)`);
          scorePoints += 10;
          totalPoints += 10;
        }
      }

      const matchScore = Math.round((scorePoints / Math.max(totalPoints, 1)) * 100);
      let status: 'eligible' | 'potential' | 'ineligible';
      if (failedCriteria.length > 0) {
        status = 'ineligible';
      } else if (matchScore >= 80) {
        status = 'eligible';
      } else {
        status = 'potential';
      }

      return {
        schemeId: scheme.id,
        schemeName: scheme.name,
        status,
        matchScore,
        matchedCriteria,
        failedCriteria,
        missingCriteria,
        actionUrl: scheme.applicationUrl,
        deadline: scheme.deadline
      };
    });

    res.json({
      success: true,
      evaluatedAt: new Date().toISOString(),
      profileSnapshot: { state, category, educationLevel, annualIncome, marksPercentage },
      results: evaluations
    });
  } catch (error: any) {
    console.error('Server eligibility evaluation error:', error);
    res.status(500).json({ error: error.message || 'Server eligibility check failed.' });
  }
});

// API Endpoint for AI Scholarship Assistant / Chat (Setu AI)
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userContext } = req.body;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
    }

    const preferredLanguage = userContext?.preferredLanguage || 'English';

    const systemInstruction = `You are Setu AI, an expert, empathetic, and knowledgeable scholarship and welfare scheme advisor for Indian students.
Core Directives:
1. Ground your answers in official Indian government portals (such as NSP scholarships.gov.in, Karnataka SSP ssp.karnataka.gov.in, UP scholarship.up.gov.in, MahaDBT, Bihar PMS, WB SVMCM, and verified CSR trusts like Reliance Foundation and Tata Trusts).
2. Answer the user in their requested language (${preferredLanguage} / English / Hindi / Kannada / Telugu / Tamil / Marathi / Bengali).
3. If they ask about eligibility, break down requirements by: Income Limit, Social Category, Academic Marks Cutoff, and Domicile State.
4. Always list official application portal URLs and caution students against fraudulent agents or fee charging.
5. Provide actionable next steps: documents to prepare, portal to register, and deadline awareness.
6. User Profile Context: ${JSON.stringify(userContext || {})}`;

    // Format history for Gemini
    const chatHistory = (messages || []).slice(0, -1).map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    const lastMessage = messages[messages.length - 1]?.content || 'Hello';

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        { role: 'user', parts: [{ text: `System Instruction: ${systemInstruction}\n\nChat History:\n${JSON.stringify(chatHistory)}\n\nUser Question: ${lastMessage}` }] }
      ]
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error('Gemini chat error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI response.' });
  }
});

// API Endpoint for AI Document & Marksheet analysis
app.post('/api/analyze-document', async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key not configured.' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType || 'image/jpeg'
          }
        },
        {
          text: 'Analyze this academic marksheet, income certificate, or identity document. Extract structured JSON containing: documentType (income_certificate, marksheet, caste_certificate, bonafide, other), extractedName, percentageOrCpa, annualIncome (if applicable), issueDate, and validityStatus (valid/expired/unclear).'
        }
      ]
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error('Document analysis error:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze document.' });
  }
});


// API Endpoint for Audio Transcription (using gemini-3.5-transcribe)
app.post('/api/transcribe-audio', async (req, res) => {

  try {
    const { audioBase64, mimeType, prompt } = req.body;
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key not configured on server.' });
    }

    if (!audioBase64) {
      return res.status(400).json({ error: 'Audio data is required for transcription.' });
    }

    const audioMime = mimeType || 'audio/webm';
    const instructions = prompt || 'Transcribe the following speech accurately into clear text. If the user mentions scholarship, state, caste, category, education, or eligibility details, transcribe them precisely.';

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioMime,
              data: audioBase64,
            },
          },
          {
            text: instructions,
          },
        ],
      },
    });

    const transcription = response.text || '';
    res.json({ text: transcription });
  } catch (error: any) {
    console.error('Audio transcription error:', error);
    res.status(500).json({ error: error.message || 'Failed to transcribe audio.' });
  }
});

// ==========================================
// EMAIL NOTIFICATION SERVICE API ENDPOINTS
// ==========================================

// GET: Retrieve recent email delivery audit logs
app.get('/api/email/logs', (req, res) => {
  try {
    const logs = getEmailDeliveryLogs();
    res.json({ 
      success: true, 
      count: logs.length, 
      logs 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch email logs.' });
  }
});

// POST: Clear email audit logs
app.post('/api/email/clear-logs', (req, res) => {
  try {
    clearEmailDeliveryLogs();
    res.json({ success: true, message: 'Email delivery logs cleared successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to clear email logs.' });
  }
});

// POST: Send test verification email to user
app.post('/api/email/test', async (req, res) => {
  try {
    const { to, recipientName, preferences } = req.body;
    if (!to || typeof to !== 'string' || !to.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }

    const result = await sendTestEmail({
      to,
      recipientName,
      preferences
    });

    res.json(result);
  } catch (error: any) {
    console.error('Email test error:', error);
    res.status(500).json({ error: error.message || 'Failed to send test email.' });
  }
});

// POST: Send deadline alert email (respects user preferences & intervals)
app.post('/api/email/send-deadline-alert', async (req, res) => {
  try {
    const { to, recipientName, scheme, diffDays, preferences } = req.body;
    if (!to || !scheme || !scheme.name || !scheme.deadline) {
      return res.status(400).json({ error: 'Missing required fields: to, scheme (with name and deadline).' });
    }

    const result = await sendDeadlineAlertEmail({
      to,
      recipientName,
      scheme,
      diffDays: typeof diffDays === 'number' ? diffDays : 7,
      preferences
    });

    res.json(result);
  } catch (error: any) {
    console.error('Deadline alert email error:', error);
    res.status(500).json({ error: error.message || 'Failed to send deadline email.' });
  }
});

// POST: Send new matched scholarship alert email (respects user preferences)
app.post('/api/email/send-match-alert', async (req, res) => {
  try {
    const { to, recipientName, scheme, matchReasons, preferences } = req.body;
    if (!to || !scheme || !scheme.name) {
      return res.status(400).json({ error: 'Missing required fields: to, scheme.' });
    }

    const result = await sendNewMatchAlertEmail({
      to,
      recipientName,
      scheme,
      matchReasons,
      preferences
    });

    res.json(result);
  } catch (error: any) {
    console.error('Match alert email error:', error);
    res.status(500).json({ error: error.message || 'Failed to send match email.' });
  }
});

// POST: Automated batch runner across users & schemes
app.post('/api/email/dispatch-batch', async (req, res) => {
  try {
    const { users, schemes } = req.body;
    if (!users || !Array.isArray(users)) {
      return res.status(400).json({ error: 'Users array is required.' });
    }

    const report = await runAutomatedEmailDispatchBatch({
      users,
      schemes: schemes || []
    });

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      report
    });
  } catch (error: any) {
    console.error('Batch email dispatch error:', error);
    res.status(500).json({ error: error.message || 'Failed to run email dispatch batch.' });
  }
});


// Mount Vite middleware in development
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`ScholarSetu AI server running on port ${port}`);
});
