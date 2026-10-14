import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'te' | 'ta' | 'mr' | 'bn';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা' }
];

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.directory': 'Scheme Directory',
    'nav.eligibility': 'Check Eligibility',
    'nav.tracker': 'Application Tracker',
    'nav.dashboard': 'Student Dashboard',
    'nav.documents': 'My Documents',
    'nav.notifications': 'Live Alerts',
    'nav.aiAssistant': 'Setu AI Advisor',
    'nav.admin': 'Sync Gateway',
    'nav.signIn': 'Sign In / Register',
    'nav.signOut': 'Sign Out',
    'nav.profile': 'My Profile',
    'nav.guest': 'Guest Student',

    // Hero & Landing
    'hero.badge': 'Verified Central & State Scholarships • AY 2026-27',
    'hero.title1': 'Unlock Every Scholarship',
    'hero.title2': 'You Deserve in India',
    'hero.subtitle': 'ScholarSetu AI connects students with verified government welfare schemes, state portals, and top corporate CSR grants with instant eligibility checks, private document vault, and real-time deadline alerts.',
    'hero.ctaCheck': 'Check My Eligibility',
    'hero.ctaBrowse': 'Explore 150+ Schemes',
    'hero.statSchemes': 'Verified Schemes',
    'hero.statStudents': 'Students Guided',
    'hero.statFunding': 'Direct Benefits Tracked',

    // Directory
    'directory.title': 'National & State Scholarship Directory',
    'directory.subtitle': 'Browse verified government welfare programs, central sector schemes, and philanthropic grants with genuine official application links.',
    'directory.searchPlaceholder': 'Search by scheme name, department, state, or course...',
    'directory.allCategories': 'All Categories',
    'directory.allStates': 'All States',
    'directory.applyOfficial': 'Official Portal',
    'directory.viewDetails': 'View Details',
    'directory.deadline': 'Deadline',
    'directory.benefit': 'Benefit',

    // Eligibility
    'eligibility.title': 'Automatic Eligibility Engine',
    'eligibility.subtitle': 'Enter your academic, social, and financial details to instantly discover schemes you qualify for.',
    'eligibility.calculate': 'Analyze My Eligibility',
    'eligibility.stepPersonal': 'Personal Details',
    'eligibility.stepEducation': 'Education Details',
    'eligibility.stepFinancial': 'Financial & Category',
    'eligibility.resultEligible': 'Eligible Schemes',
    'eligibility.resultPotential': 'Potential Matches',
    'eligibility.resultIneligible': 'Ineligible Schemes',

    // Document Vault
    'vault.title': 'Personalized Document Vault',
    'vault.subtitle': 'Safely store, organize, and verify your certificates for instant application readiness.',
    'vault.uploadButton': 'Upload Document',
    'vault.checklistTitle': 'Scholarship Readiness Checklist',
    'vault.verifiedBadge': 'Self-Attested',
    'vault.pendingBadge': 'Pending Review',
    'vault.missingBadge': 'Missing Required',
    'vault.expiredBadge': 'Expired',
    'vault.privacyNotice': 'Your documents are encrypted and accessible only by you. ScholarSetu does not share your private certificates publicly.',

    // Application Tracker
    'tracker.title': 'Scholarship Application Pipeline',
    'tracker.subtitle': 'Track your submissions, monitor review milestones, and receive automated deadline warnings.',
    'tracker.addApplication': 'Track New Application',
    'tracker.statusInterested': 'Interested',
    'tracker.statusPreparing': 'Preparing Documents',
    'tracker.statusApplied': 'Submitted Externally',
    'tracker.statusUnderReview': 'Under Review',
    'tracker.statusApproved': 'Approved / Disbursed',

    // AI Assistant
    'ai.title': 'Setu AI — Contextual Scholarship Advisor',
    'ai.subtitle': 'Ask questions about scheme eligibility, quota criteria, required certificates, or official grievance redressal.',
    'ai.inputPlaceholder': 'Ask Setu AI anything about scholarships in your language...',
    'ai.disclaimer': 'Setu AI answers are grounded in verified government notifications. Always verify with official portal notifications.'
  },
  hi: {
    // Navigation
    'nav.home': 'होम',
    'nav.directory': 'छात्रवृत्ति डायरेक्टरी',
    'nav.eligibility': 'पात्रता जांचें',
    'nav.tracker': 'आवेदन ट्रैकर',
    'nav.dashboard': 'छात्र डैशबोर्ड',
    'nav.documents': 'मेरे दस्तावेज़',
    'nav.notifications': 'लाइव अलर्ट',
    'nav.aiAssistant': 'सेतु AI सलाहकार',
    'nav.admin': 'सिंक गेटवे',
    'nav.signIn': 'लॉगिन / रजिस्टर',
    'nav.signOut': 'लॉगआउट',
    'nav.profile': 'मेरी प्रोफ़ाइल',
    'nav.guest': 'अतिथि छात्र',

    // Hero & Landing
    'hero.badge': 'सत्यापित केंद्र व राज्य छात्रवृत्तियां • 2026-27',
    'hero.title1': 'हर छात्रवृत्ति तक पहुंच',
    'hero.title2': 'आपके अपने सेतु के साथ',
    'hero.subtitle': 'स्कॉलरसेतु AI छात्रों को सरकारी कल्याणकारी योजनाओं, राज्य पोर्टलों और प्रामाणिक CSR अनुदानों से सीधे जोड़ता है — त्वरित पात्रता, सुरक्षित दस्तावेज़ वॉल्ट और समय पर अलर्ट के साथ।',
    'hero.ctaCheck': 'मेरी पात्रता जांचें',
    'hero.ctaBrowse': '150+ योजनाएं देखें',
    'hero.statSchemes': 'सत्यापित योजनाएं',
    'hero.statStudents': 'मार्गदर्शित छात्र',
    'hero.statFunding': 'प्रत्यक्ष लाभ सहायता',

    // Directory
    'directory.title': 'राष्ट्रीय एवं राज्य छात्रवृत्ति डायरेक्टरी',
    'directory.subtitle': 'सत्यापित सरकारी कल्याणकारी योजनाओं और आधिकारिक आवेदन लिंक की सूची देखें।',
    'directory.searchPlaceholder': 'योजना का नाम, विभाग, राज्य या पाठ्यक्रम खोजें...',
    'directory.allCategories': 'सभी श्रेणियां',
    'directory.allStates': 'सभी राज्य',
    'directory.applyOfficial': 'आधिकारिक पोर्टल',
    'directory.viewDetails': 'विवरण देखें',
    'directory.deadline': 'अंतिम तिथि',
    'directory.benefit': 'लाभ राशि',

    // Eligibility
    'eligibility.title': 'स्वचालित पात्रता इंजन',
    'eligibility.subtitle': 'अपनी शैक्षणिक, सामाजिक और वित्तीय जानकारी दर्ज करके तुरंत योग्य योजनाएं खोजें।',
    'eligibility.calculate': 'पात्रता विश्लेषण करें',
    'eligibility.stepPersonal': 'व्यक्तिगत विवरण',
    'eligibility.stepEducation': 'शैक्षणिक विवरण',
    'eligibility.stepFinancial': 'वित्तीय एवं श्रेणी विवरण',
    'eligibility.resultEligible': 'योग्य योजनाएं',
    'eligibility.resultPotential': 'संभावित योजनाएं',
    'eligibility.resultIneligible': 'अयोग्य योजनाएं',

    // Document Vault
    'vault.title': 'व्यक्तिगत दस्तावेज़ वॉल्ट',
    'vault.subtitle': 'छात्रवृत्ति आवेदन के लिए अपने प्रमाणपत्रों को सुरक्षित रखें और जांचें।',
    'vault.uploadButton': 'दस्तावेज़ अपलोड करें',
    'vault.checklistTitle': 'छात्रवृत्ति तैयारी चेकलिस्ट',
    'vault.verifiedBadge': 'स्व-सत्यापित',
    'vault.pendingBadge': 'समीक्षा लंबित',
    'vault.missingBadge': 'अनिवार्य अनुपलब्ध',
    'vault.expiredBadge': 'समय समाप्त',
    'vault.privacyNotice': 'आपके दस्तावेज़ पूर्णतः एन्क्रिप्टेड और सुरक्षित हैं। स्कॉलरसेतु उन्हें कभी सार्वजनिक नहीं करता।',

    // Application Tracker
    'tracker.title': 'आवेदन प्रगति पाइपलाइन',
    'tracker.subtitle': 'अपने सबमिशन ट्रैक करें और समय सीमा समाप्त होने से पहले स्वचालित अलर्ट प्राप्त करें।',
    'tracker.addApplication': 'नया आवेदन जोड़ें',
    'tracker.statusInterested': 'रुचि है',
    'tracker.statusPreparing': 'दस्तावेज़ तैयार',
    'tracker.statusApplied': 'आवेदन जमा किया',
    'tracker.statusUnderReview': 'समीक्षाधीन',
    'tracker.statusApproved': 'स्वीकृत / भुगतान जारी',

    // AI Assistant
    'ai.title': 'सेतु AI — संदर्भ छात्रवृत्ति सलाहकार',
    'ai.subtitle': 'छात्रवृत्ति पात्रता, आवश्यक प्रमाणपत्रों और आधिकारिक प्रक्रियाओं के बारे में अपनी भाषा में पूछें।',
    'ai.inputPlaceholder': 'सेतु AI से अपनी भाषा में कोई भी प्रश्न पूछें...',
    'ai.disclaimer': 'सेतु AI के उत्तर आधिकारिक सरकारी अधिसूचनाओं पर आधारित हैं।'
  },
  kn: {
    'nav.home': 'ಮುಖಪುಟ',
    'nav.directory': 'ಯೋಜನೆಗಳ ಕೋಶ',
    'nav.eligibility': 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
    'nav.tracker': 'ಅರ್ಜಿ ಟ್ರ್ಯಾಕರ್',
    'nav.dashboard': 'ವಿದ್ಯಾರ್ಥಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'nav.documents': 'ನನ್ನ ದಾಖಲೆಗಳು',
    'nav.notifications': 'ಲೈವ್ ಎಚ್ಚರಿಕೆಗಳು',
    'nav.aiAssistant': 'ಸೇತು AI ಸಲಹೆಗಾರ',
    'nav.admin': 'ಸಿಂಕ್ ಗೇಟ್‌ವೇ',
    'nav.signIn': 'ಲಾಗಿನ್ / ನೋಂದಣಿ',
    'nav.signOut': 'ಲಾಗ್ ಔಟ್',
    'nav.profile': 'ನನ್ನ ವಿವರ',
    'nav.guest': 'ಅತಿಥಿ ವಿದ್ಯಾರ್ಥಿ',
    'hero.badge': 'ದೃಢೀಕೃತ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು • 2026-27',
    'hero.title1': 'ನಿಮಗೆ ಅರ್ಹವಾದ ಪ್ರತಿಯೊಂದು',
    'hero.title2': 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಪಡೆಯಿರಿ',
    'hero.subtitle': 'ಕರ್ನಾಟಕ ಎಸ್‌ಎಸ್‌ಪಿ ಮತ್ತು ರಾಷ್ಟ್ರೀಯ ಪೋರ್ಟಲ್‌ಗಳ ದೃಢೀಕೃತ ಯೋಜನೆಗಳನ್ನು ನೇರವಾಗಿ ಹುಡುಕಿ.',
    'hero.ctaCheck': 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
    'hero.ctaBrowse': 'ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    'hero.statSchemes': 'ದೃಢೀಕೃತ ಯೋಜನೆಗಳು',
    'hero.statStudents': 'ಮಾರ್ಗದರ್ಶನ ಪಡೆದ ವಿದ್ಯಾರ್ಥಿಗಳು',
    'hero.statFunding': 'ನೇರ ಸಹಾಯಧನ',
    'directory.title': 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳ ಅಧಿಕೃತ ಡೈರೆಕ್ಟರಿ',
    'directory.subtitle': 'ಸರ್ಕಾರಿ ಮತ್ತು ಖಾಸಗಿ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳ ಅಧಿಕೃತ ಮಾಹಿತಿ ಹಾಗೂ ಅರ್ಜಿ ಲಿಂಕ್‌ಗಳು.',
    'directory.searchPlaceholder': 'ಯೋಜನೆಯ ಹೆಸರು, ಇಲಾಖೆ ಅಥವಾ ಕೋರ್ಸ್ ಹುಡುಕಿ...',
    'directory.allCategories': 'ಎಲ್ಲಾ ವರ್ಗಗಳು',
    'directory.allStates': 'ಎಲ್ಲಾ ರಾಜ್ಯಗಳು',
    'directory.applyOfficial': 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್',
    'directory.viewDetails': 'ವಿವರ ನೋಡಿ',
    'directory.deadline': 'ಕೊನೆಯ ದಿನಾಂಕ',
    'directory.benefit': 'ಮೊತ್ತ',
    'eligibility.title': 'ಸ್ವಯಂಚಾಲಿತ ಅರ್ಹತಾ ಪರೀಕ್ಷೆ',
    'eligibility.subtitle': 'ನಿಮ್ಮ ಶಿಕ್ಷಣ ಮತ್ತು ಆರ್ಥಿಕ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ತಿಳಿಯಿರಿ.',
    'eligibility.calculate': 'ಅರ್ಹತೆ ಲೆಕ್ಕಾಚಾರ',
    'vault.title': 'ವೈಯಕ್ತಿಕ ದಾಖಲೆಗಳ ವಾಲ್ಟ್',
    'vault.subtitle': 'ಪ್ರಮಾಣಪತ್ರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಿ ಮತ್ತು ಸಿದ್ಧತೆ ಪರಿಶೀಲಿಸಿ.',
    'vault.uploadButton': 'ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'vault.checklistTitle': 'ದಾಖಲೆ ಸಿದ್ಧತೆ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ',
    'tracker.title': 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಅರ್ಜಿ ಟ್ರ್ಯಾಕರ್',
    'tracker.subtitle': 'ನಿಮ್ಮ ಅರ್ಜಿ ಸ್ಥಿತಿ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',
    'ai.title': 'ಸೇತು AI — ವಿದ್ಯಾರ್ಥಿವೇತನ ಸಹಾಯಕ',
    'ai.subtitle': 'ಅರ್ಹತೆ ಮತ್ತು ದಾಖಲೆಗಳ ಕುರಿತು ಕನ್ನಡದಲ್ಲಿಯೇ ಪ್ರಶ್ನಿಸಿ.',
    'ai.inputPlaceholder': 'ಸೇತು AI ಬಳಿ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ...'
  },
  te: {
    'nav.home': 'హోమ్',
    'nav.directory': 'స్కాలర్‌షిప్ల డైరెక్టరీ',
    'nav.eligibility': 'అర్హత తనిఖీ',
    'nav.tracker': 'దరఖాస్తు ట్రాకర్',
    'nav.dashboard': 'విద్యార్థి డ్యాష్‌బోర్డ్',
    'nav.documents': 'నా పత్రాలు',
    'nav.notifications': 'లైవ్ హెచ్చరికలు',
    'nav.aiAssistant': 'సేతు AI సలహాదారు',
    'nav.admin': 'సింక్ గేట్‌వే',
    'nav.signIn': 'లాగిన్ / రిజిస్టర్',
    'nav.signOut': 'లాగ్ అవుట్',
    'nav.profile': 'నా ప్రొఫైల్',
    'nav.guest': 'అతిథి విద్యార్థి',
    'hero.badge': 'ధృవీకరించబడిన కేంద్ర & రాష్ట్ర స్కాలర్‌షిప్‌లు • 2026-27',
    'hero.title1': 'మీకు అర్హత ఉన్న ప్రతి',
    'hero.title2': 'స్కాలర్‌షిప్‌ను పొందండి',
    'hero.subtitle': 'అధికారిక ప్రభుత్వ పథకాలు మరియు సంక్షేమ కార్యక్రమాలను సులభంగా కనుగొనండి.',
    'hero.ctaCheck': 'అర్హతను తనిఖీ చేయండి',
    'hero.ctaBrowse': 'పథకాలను చూడండి',
    'hero.statSchemes': 'ధృవీకరించబడిన పథకాలు',
    'hero.statStudents': 'మార్గదర్శకత్వం పొందిన విద్యార్థులు',
    'hero.statFunding': 'ప్రత్యక్ష ప్రయోజనాలు',
    'directory.title': 'జాతీయ & రాష్ట్ర స్కాలర్‌షిప్ డైరెక్టరీ',
    'directory.subtitle': 'అధికారిక దరఖాస్తు లింకులు మరియు వివరాలు.',
    'directory.searchPlaceholder': 'పథకం పేరు, రాష్ట్రం లేదా కోర్సును శోధించండి...',
    'directory.allCategories': 'అన్ని వర్గాలు',
    'directory.allStates': 'అన్ని రాష్ట్రాలు',
    'directory.applyOfficial': 'అధికారిక పోర్టల్',
    'directory.viewDetails': 'వివరాలు చూడండి',
    'directory.deadline': 'గడువు తేదీ',
    'directory.benefit': 'ప్రయోజనం',
    'eligibility.title': 'స్వయంచాలక అర్హత పరీక్ష',
    'eligibility.subtitle': 'మీ వివరాలను నమోదు చేసి తగిన పథకాలను పొందండి.',
    'eligibility.calculate': 'అర్హతను విశ్లేషించండి',
    'vault.title': 'వ్యక్తిగత డాక్యుమెంట్ వాల్ట్',
    'vault.subtitle': 'మీ సర్టిఫికెట్లను సురక్షితంగా ఉంచండి.',
    'vault.uploadButton': 'పత్రాన్ని అప్‌లోడ్ చేయండి',
    'vault.checklistTitle': 'డాక్యుమెంట్ సన్నద్ధత చెక్‌లిస్ట్',
    'tracker.title': 'దరఖాస్తు పైప్‌లైన్',
    'tracker.subtitle': 'మీ దరఖాస్తుల స్థితిని పర్యవేక్షించండి.',
    'ai.title': 'సేతు AI — సంభాషణ సలహాదారు',
    'ai.subtitle': 'స్కాలర్‌షిప్ అర్హత మరియు పత్రాల వివరాలను తెలుగులో అడగండి.',
    'ai.inputPlaceholder': 'సేతు AIని ఏదైనా అడగండి...'
  },
  ta: {
    'nav.home': 'முகப்பு',
    'nav.directory': 'உதவித்தொகை அடைவு',
    'nav.eligibility': 'தகுதி சரிபார்ப்பு',
    'nav.tracker': 'விண்ணப்ப கண்காணிப்பாளர்',
    'nav.dashboard': 'மாணவர் டாஷ்போர்டு',
    'nav.documents': 'என் ஆவணங்கள்',
    'nav.notifications': 'நேரலை விழிப்பூட்டல்கள்',
    'nav.aiAssistant': 'சேது AI ஆலோசகர்',
    'nav.admin': 'ஒத்திசைவு நுழைவாயில்',
    'nav.signIn': 'உள்நுழை / பதிவு செய்',
    'nav.signOut': 'வெளியேறு',
    'nav.profile': 'என் சுயவிவரம்',
    'nav.guest': 'விருந்தினர் மாணவர்',
    'hero.badge': 'சரிபார்க்கப்பட்ட மத்திய & மாநில உதவித்தொகைகள் • 2026-27',
    'hero.title1': 'உங்களுக்குரிய அனைத்து',
    'hero.title2': 'உதவித்தொகையையும் பெறுங்கள்',
    'hero.subtitle': 'அரசு நலத்திட்டங்கள் மற்றும் கல்வி உதவித்தொகைகளை எளிதாக கண்டறியுங்கள்.',
    'hero.ctaCheck': 'தகுதியை சரிபார்க்கவும்',
    'hero.ctaBrowse': 'திட்டங்களை ஆராயுங்கள்',
    'hero.statSchemes': 'சரிபார்க்கப்பட்ட திட்டங்கள்',
    'hero.statStudents': 'வழிகாட்டப்பட்ட மாணவர்கள்',
    'hero.statFunding': 'நேரடி பலன்கள்',
    'directory.title': 'தேசிய மற்றும் மாநில உதவித்தொகை அடைவு',
    'directory.subtitle': 'அதிகாரப்பூர்வ விண்ணப்ப இணைப்புகள் மற்றும் வழிகாட்டுதல்கள்.',
    'directory.searchPlaceholder': 'திட்டத்தின் பெயர், மாநிலம் அல்லது படிப்பைத் தேடுங்கள்...',
    'directory.allCategories': 'அனைத்து பிரிவுகள்',
    'directory.allStates': 'அனைத்து மாநிலங்கள்',
    'directory.applyOfficial': 'அதிகாரப்பூர்வ போர்டல்',
    'directory.viewDetails': 'விவரங்களை காண்க',
    'directory.deadline': 'கடைசி தேதி',
    'directory.benefit': 'தொகை',
    'eligibility.title': 'தானியங்கி தகுதி சோதனை',
    'eligibility.subtitle': 'உங்கள் விவரங்களை உள்ளிட்டு தகுதியான திட்டங்களை கண்டறியுங்கள்.',
    'eligibility.calculate': 'தகுதியை கணக்கிடுங்கள்',
    'vault.title': 'தனிப்பட்ட ஆவண பெட்டகம்',
    'vault.subtitle': 'உங்கள் சான்றிதழ்களை பாதுகாப்பாக சேமிக்கவும்.',
    'vault.uploadButton': 'ஆவணத்தைப் பதிவேற்றவும்',
    'vault.checklistTitle': 'ஆவண தயார்நிலை சரிபார்ப்பு பட்டியல்',
    'tracker.title': 'விண்ணப்ப கண்காணிப்பு',
    'tracker.subtitle': 'விண்ணப்ப நிலையை கண்காணிக்கவும்.',
    'ai.title': 'சேது AI — கல்வி ஆலோசகர்',
    'ai.subtitle': 'உதவித்தொகை வினாக்களை தமிழில் கேளுங்கள்.',
    'ai.inputPlaceholder': 'சேது AI இடம் எதையும் கேளுங்கள்...'
  },
  mr: {
    'nav.home': 'मुख्यपृष्ठ',
    'nav.directory': 'शिष्यवृत्ती डिरेक्टरी',
    'nav.eligibility': 'पात्रता तपासा',
    'nav.tracker': 'अर्ज ट्रॅकर',
    'nav.dashboard': 'विद्यार्थी डॅशबोर्ड',
    'nav.documents': 'माझी कागदपत्रे',
    'nav.notifications': 'थेट सूचना',
    'nav.aiAssistant': 'सेतू AI मार्गदर्शक',
    'nav.admin': 'सिंक गेटवे',
    'nav.signIn': 'लॉगिन / नोंदणी',
    'nav.signOut': 'लॉगआउट',
    'nav.profile': 'माझे प्रोफाइल',
    'nav.guest': 'अतिथी विद्यार्थी',
    'hero.badge': 'प्रमाणित केंद्र व राज्य शिष्यवृत्ती • 2026-27',
    'hero.title1': 'आपल्या हक्काची प्रत्येक',
    'hero.title2': 'शिष्यवृत्ती मिळवा',
    'hero.subtitle': 'महाಡಿಬಿಟಿ आणि राष्ट्रीय शिष्यवृत्ती पोर्टलच्या अधिकृत योजनांचा शोध घ्या.',
    'hero.ctaCheck': 'पात्रता तपासा',
    'hero.ctaBrowse': 'सर्व योजना पहा',
    'hero.statSchemes': 'प्रमाणित योजना',
    'hero.statStudents': 'मार्गदर्शित विद्यार्थी',
    'hero.statFunding': 'थेट लाभ निधी',
    'directory.title': 'राष्ट्रीय आणि राज्य शिष्यवृत्ती सूची',
    'directory.subtitle': 'अधिकृत अर्ज दुवे आणि नियमावली.',
    'directory.searchPlaceholder': 'योजनेचे नाव, विभाग किंवा अभ्यासक्रम शोधा...',
    'directory.allCategories': 'सर्व वर्ग',
    'directory.allStates': 'सर्व राज्ये',
    'directory.applyOfficial': 'अधिकृत पोर्टल',
    'directory.viewDetails': 'तपशील पहा',
    'directory.deadline': 'शेवटची तारीख',
    'directory.benefit': 'लाभाची रक्कम',
    'eligibility.title': 'स्वयंचलित पात्रता चाचणी',
    'eligibility.subtitle': 'आपली माहिती भरून पात्र योजना शोधा.',
    'eligibility.calculate': 'पात्रता तपासा',
    'vault.title': 'वैयक्तिक दस्तऐवज व्हॉल्ट',
    'vault.subtitle': 'आपली प्रमाणपत्रे सुरक्षित ठेवा व पडताळा.',
    'vault.uploadButton': 'दस्तऐवज अपलोड करा',
    'vault.checklistTitle': 'कागदपत्र तयारी चेकलिस्ट',
    'tracker.title': 'अर्ज ट्रॅकर',
    'tracker.subtitle': 'अर्जांची स्थिती व मुदत ट्रॅक करा.',
    'ai.title': 'सेतू AI — शिष्यवृत्ती सल्लागार',
    'ai.subtitle': 'मराठीत शिष्यवृत्ती संदर्भातील शंका विचारा.',
    'ai.inputPlaceholder': 'सेतू AI ला कोणताही प्रश्न विचारा...'
  },
  bn: {
    'nav.home': 'হোম',
    'nav.directory': 'স্কলারশিপ ডিরেক্টরি',
    'nav.eligibility': 'যোগ্যতা যাচাই',
    'nav.tracker': 'আবেদন ট্র্যাকার',
    'nav.dashboard': 'ছাত্র ড্যাশবোর্ড',
    'nav.documents': 'আমার নথিপত্র',
    'nav.notifications': 'লাইভ সতর্কতা',
    'nav.aiAssistant': 'সেতু AI উপদেষ্টা',
    'nav.admin': 'সিঙ্ক গেটওয়ে',
    'nav.signIn': 'লগইন / নিবন্ধন',
    'nav.signOut': 'লগআউট',
    'nav.profile': 'আমার প্রোফাইল',
    'nav.guest': 'অতিথি ছাত্র',
    'hero.badge': 'যাচাইকৃত কেন্দ্রীয় ও রাজ্য বৃত্তি • ২০২৬-২৭',
    'hero.title1': 'আপনার প্রাপ্য প্রতিটি',
    'hero.title2': 'বৃত্তি সহজে খুঁজুন',
    'hero.subtitle': 'ঐক্যশ্রী, স্বামী বিবেকানন্দ মেরিট-কাম-মিন্স ও কেন্দ্রীয় স্কলারশিপের সঠিক তথ্য।',
    'hero.ctaCheck': 'যোগ্যতা যাচাই করুন',
    'hero.ctaBrowse': 'সকল বৃত্তি দেখুন',
    'hero.statSchemes': 'যাচাইকৃত স্কলারশিপ',
    'hero.statStudents': 'পথপ্রদর্শিত শিক্ষার্থী',
    'hero.statFunding': 'প্রত্যক্ষ আর্থিক সহায়তা',
    'directory.title': 'জাতীয় ও রাজ্য স্কলারশিপ ডিরেক্টরি',
    'directory.subtitle': 'সরকারী ও বেসরকারী বৃত্তির নির্ভরযোগ্য তথ্য ও অফিসিয়াল লিঙ্ক।',
    'directory.searchPlaceholder': 'স্কলারশিপের নাম, রাজ্য বা কোর্স খুঁজুন...',
    'directory.allCategories': 'সকল বিভাগ',
    'directory.allStates': 'সকল রাজ্য',
    'directory.applyOfficial': 'অফিসিয়াল পোর্টাল',
    'directory.viewDetails': 'বিস্তারিত দেখুন',
    'directory.deadline': 'শেষ তারিখ',
    'directory.benefit': 'বৃত্তির পরিমাণ',
    'eligibility.title': 'স্বয়ংক্রিয় যোগ্যতা ক্যালকুলেটর',
    'eligibility.subtitle': 'আপনার তথ্য দিয়ে অবিলম্বে উপযুক্ত স্কলারশিপ জানুন।',
    'eligibility.calculate': 'যোগ্যতা বিচার করুন',
    'vault.title': 'ব্যক্তিগত নথিপত্র ভল্ট',
    'vault.subtitle': 'আপনার সকল সার্টিফিকেট নিরাপদে রাখুন।',
    'vault.uploadButton': 'নথি আপলোড করুন',
    'vault.checklistTitle': 'নথিপত্র প্রস্তুতি তালিকা',
    'tracker.title': 'আবেদন ট্র্যাকার',
    'tracker.subtitle': 'আপনার আবেদনের অবস্থা পর্যবেক্ষণ করুন।',
    'ai.title': 'সেতু AI — স্কলারশিপ গাইড',
    'ai.subtitle': 'বাংলায় যেকোনো স্কলারশিপ সংক্রান্ত তথ্য জানুন।',
    'ai.inputPlaceholder': 'সেতু AI কে বাংলায় যেকোনো প্রশ্ন করুন...'
  }
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  languages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('scholarsetu_language') as LanguageCode;
      if (savedLang && TRANSLATIONS[savedLang]) {
        setLanguageState(savedLang);
      }
    } catch (e) {
      console.warn('Could not read language from localStorage:', e);
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('scholarsetu_language', lang);
    } catch (e) {
      console.warn('Could not save language to localStorage:', e);
    }
  };

  const t = (key: string, fallback?: string): string => {
    const currentDict = TRANSLATIONS[language];
    if (currentDict && currentDict[key]) {
      return currentDict[key];
    }
    // Fallback to English
    if (TRANSLATIONS.en[key]) {
      return TRANSLATIONS.en[key];
    }
    return fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
