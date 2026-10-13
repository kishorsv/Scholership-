export interface Scheme {
  id: string;
  name: string;
  department: string;
  category: 'Central' | 'State (Karnataka)' | 'State (Other)' | 'Minority' | 'Disability' | 'Women & Girls' | 'SC/ST/OBC' | 'Vocational';
  educationLevel: ('School' | 'Diploma' | 'Undergraduate' | 'Postgraduate' | 'PhD' | 'Vocational' | 'Professional')[];
  minAge?: number;
  maxAge?: number;
  maxFamilyIncome: number; // in INR per annum
  minMarksPercentage?: number;
  eligibleStates: string[]; // ['All'] or ['Karnataka', ...]
  eligibleCategories: ('General' | 'OBC' | 'SC' | 'ST' | 'Minority' | 'EWS' | 'All')[];
  genderRequirement?: 'All' | 'Female' | 'Male' | 'Transgender';
  disabilityEligible?: boolean;
  benefitAmount: string;
  description: string;
  deadline: string; // YYYY-MM-DD or text
  applicationUrl: string;
  sourceUrl: string;
  verificationDate: string;
  requiredDocuments: string[];
  faqs: { q: string; a: string }[];
}

export const INITIAL_SCHEMES: Scheme[] = [
  {
    id: 'nsp-post-matric-sc',
    name: 'Post Matric Scholarship for SC Students (Central Sector)',
    department: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'Central',
    educationLevel: ['Undergraduate', 'Postgraduate', 'Diploma', 'Professional'],
    maxFamilyIncome: 250000,
    minMarksPercentage: 50,
    eligibleStates: ['All'],
    eligibleCategories: ['SC'],
    benefitAmount: 'Full Tuition Fee + Maintenance Allowance up to ₹15,000/year',
    description: 'Financial assistance to Scheduled Caste students studying at post matriculation or post-secondary stage to enable them to complete their education.',
    deadline: '2026-11-30',
    applicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.myscheme.gov.in/schemes/pm-usp',
    verificationDate: '2026-09-15',
    requiredDocuments: [
      'Caste Certificate',
      'Income Certificate (Issued by competent authority)',
      'Previous Academic Marksheets',
      'Aadhaar Seeded Bank Passbook',
      'Fee Receipt from Institution'
    ],
    faqs: [
      { q: 'Can students studying through distance education apply?', a: 'No, only regular and full-time courses recognized by UGC/AICTE are eligible.' },
      { q: 'Is income certificate required every year?', a: 'Yes, fresh income certificate is required for renewal/fresh applications.' }
    ]
  },
  {
    id: 'vidyasiri-kar',
    name: 'Vidhyasiri - Chief Minister\'s Food & Accommodation Scholarship (Karnataka)',
    department: 'Backward Classes Welfare Department, Govt of Karnataka',
    category: 'State (Karnataka)',
    educationLevel: ['Undergraduate', 'Postgraduate', 'Diploma'],
    maxFamilyIncome: 250000,
    minMarksPercentage: 50,
    eligibleStates: ['Karnataka'],
    eligibleCategories: ['OBC', 'SC', 'ST'],
    benefitAmount: '₹1,500 per month for 10 months towards food & hostel expenses',
    description: 'A flagship scheme by the Government of Karnataka to support students belonging to backward classes and weaker sections who live in hostels or paying guest accommodations away from their hometown.',
    deadline: '2026-12-15',
    applicationUrl: 'https://ssp.karnataka.gov.in',
    sourceUrl: 'https://ssp.karnataka.gov.in',
    verificationDate: '2026-10-01',
    requiredDocuments: [
      'Karnataka Domicile Certificate',
      'Category/Caste Certificate',
      'Income Certificate',
      'College Bonafide Certificate with Hostel/PG proof',
      'SSLC & Qualifying Exam Marks Card'
    ],
    faqs: [
      { q: 'Is this applicable for students living at home?', a: 'No, this specifically targets students staying in hostels or rented accommodation.' }
    ]
  },
  {
    id: 'inspire-she-dst',
    name: 'INSPIRE Scholarship for Higher Education (SHE) - DST',
    department: 'Department of Science and Technology, Govt of India',
    category: 'Central',
    educationLevel: ['Undergraduate', 'Postgraduate'],
    minAge: 17,
    maxAge: 22,
    maxFamilyIncome: 800000,
    minMarksPercentage: 85,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    benefitAmount: '₹80,000 per annum (₹60,000 cash + ₹20,000 summer research project)',
    description: 'Attracting talent to science: Fellowship for students pursuing Bachelor and Master level courses in Natural and Basic Sciences.',
    deadline: '2026-11-15',
    applicationUrl: 'https://online-inspire.gov.in',
    sourceUrl: 'https://www.online-inspire.gov.in',
    verificationDate: '2026-08-20',
    requiredDocuments: [
      'Class 12th Board Exam Marksheet (Top 1% cutoff)',
      'Eligibility Note / Advisory Note from State/Central Board',
      'Admission Form / Bonafide Certificate in BSc/MSc Course',
      'Bank Account details'
    ],
    faqs: [
      { q: 'Are professional courses like B.Tech eligible?', a: 'No, only Natural/Basic Sciences (Physics, Chemistry, Mathematics, Biology, Statistics, Geology, etc.) are eligible.' }
    ]
  },
  {
    id: 'karnataka-post-matric-obc',
    name: 'Post Matric Scholarship for OBC Students (SSP Karnataka)',
    department: 'Backward Classes Welfare Department, Karnataka',
    category: 'State (Karnataka)',
    educationLevel: ['School', 'Diploma', 'Undergraduate', 'Postgraduate', 'Vocational'],
    maxFamilyIncome: 150000,
    minMarksPercentage: 45,
    eligibleStates: ['Karnataka'],
    eligibleCategories: ['OBC'],
    benefitAmount: 'Tuition fee reimbursement + Maintenance allowance ranging from ₹4,000 to ₹8,000/year',
    description: 'Financial support for Other Backward Class students in Karnataka pursuing post-matric studies to prevent dropouts.',
    deadline: '2026-12-31',
    applicationUrl: 'https://ssp.karnataka.gov.in',
    sourceUrl: 'https://ssp.karnataka.gov.in',
    verificationDate: '2026-09-28',
    requiredDocuments: [
      'SSP Unique ID & Aadhaar Card',
      'Income and Caste Certificate (RD Number)',
      'Previous year marks card',
      'College registration/admission fee receipt'
    ],
    faqs: [
      { q: 'How to get RD Number for Income certificate?', a: 'It can be obtained online via Nadakacheri or Karnataka One portal.' }
    ]
  },
  {
    id: 'national-overseas-scholarship',
    name: 'National Overseas Scholarship for SC Students',
    department: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'Central',
    educationLevel: ['Postgraduate', 'PhD'],
    maxAge: 35,
    maxFamilyIncome: 800000,
    minMarksPercentage: 60,
    eligibleStates: ['All'],
    eligibleCategories: ['SC'],
    benefitAmount: 'Full Tuition Fee + US $15,400 or £9,900 annual maintenance allowance + Airfare',
    description: 'Financial assistance to meritorious students belonging to SC, Denotified Tribes, Nomadic and Semi-Nomadic Tribes for pursuing Master degree or Ph.D abroad.',
    deadline: '2026-11-10',
    applicationUrl: 'https://nosmsje.gov.in',
    sourceUrl: 'https://www.myscheme.gov.in/schemes/nos',
    verificationDate: '2026-09-01',
    requiredDocuments: [
      'Unconditional Offer Letter from Top 500 Ranked Foreign University',
      'Bachelor/Master Degree Certificate',
      'Income Certificate',
      'Caste Certificate',
      'Valid Passport & TOEFL/IELTS score card'
    ],
    faqs: [
      { q: 'Is work experience mandatory?', a: 'No, but relevant academic research or work experience is valued during selection.' }
    ]
  },
  {
    id: 'begum-hazrat-mahal',
    name: 'Begum Hazrat Mahal National Scholarship for Minority Girls',
    department: 'Maulana Azad Education Foundation, Ministry of Minority Affairs',
    category: 'Minority',
    educationLevel: ['School'],
    maxFamilyIncome: 200000,
    minMarksPercentage: 50,
    eligibleStates: ['All'],
    eligibleCategories: ['Minority'],
    genderRequirement: 'Female',
    benefitAmount: '₹5,000 to ₹6,000 per annum for Classes 9 to 12',
    description: 'Financial support to meritorious girl students belonging to economically weaker sections of notified minority communities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi).',
    deadline: '2026-11-20',
    applicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.myscheme.gov.in/schemes/bhm',
    verificationDate: '2026-08-15',
    requiredDocuments: [
      'School Verification Form signed by Principal',
      'Income Certificate',
      'Minority Community Declaration',
      'Bank account in student\'s name',
      'Previous class mark sheet'
    ],
    faqs: [
      { q: 'Can Class 8 students apply?', a: 'No, eligible classes are 9th, 10th, 11th, and 12th only.' }
    ]
  },
  {
    id: 'aictu-pragati-girl',
    name: 'AICTE Pragati Scholarship for Girl Students (Technical Degree/Diploma)',
    department: 'All India Council for Technical Education (AICTE)',
    category: 'Women & Girls',
    educationLevel: ['Undergraduate', 'Diploma'],
    maxFamilyIncome: 800000,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    genderRequirement: 'Female',
    benefitAmount: '₹50,000 per annum towards tuition fee and incidentals',
    description: 'Promoting Technical Education by providing incentives to meritorious girl students taking admission in AICTE approved technical institutions (Degree & Diploma).',
    deadline: '2026-12-01',
    applicationUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
    sourceUrl: 'https://www.myscheme.gov.in/schemes/aicte-pragati',
    verificationDate: '2026-09-10',
    requiredDocuments: [
      'Qualifying examination mark sheet (10th/12th)',
      'Current Academic Year Tuition Fee receipt',
      'Admission letter issued by Centralized Admission Authority',
      'Income Certificate (< 8 Lakhs)',
      'Bank Account Passbook in candidate\'s name'
    ],
    faqs: [
      { q: 'Is lateral entry student eligible?', a: 'Yes, second year lateral entry students admitted in AICTE approved institutions can apply.' }
    ]
  },
  {
    id: 'disability-trust-fund-scholarship',
    name: 'National Scholarship for Students with Disabilities',
    department: 'Department of Empowerment of Persons with Disabilities, Govt of India',
    category: 'Disability',
    educationLevel: ['School', 'Diploma', 'Undergraduate', 'Postgraduate', 'Vocational'],
    maxFamilyIncome: 300000,
    disabilityEligible: true,
    minMarksPercentage: 40,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    benefitAmount: 'Tuition fees + maintenance allowance up to ₹30,000 per year + aids/appliances allowance',
    description: 'Financial assistance for students with benchmark disabilities (40% or more disability) to pursue higher education and professional courses.',
    deadline: '2026-12-10',
    applicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.myscheme.gov.in/schemes/disability-scholarship',
    verificationDate: '2026-09-05',
    requiredDocuments: [
      'Valid UDID Card (Unique Disability ID) or Medical Disability Certificate (>=40%)',
      'Income Certificate',
      'Previous Marksheets',
      'Fee receipt',
      'Bank Passbook'
    ],
    faqs: [
      { q: 'What is the minimum disability percentage required?', a: 'A minimum of 40% certified benchmark disability is required.' }
    ]
  },
  {
    id: 'karnataka-freemanship-iti',
    name: 'Karnataka Directorate of Employment & Training ITI Stipend Scheme',
    department: 'Department of Employment and Training, Govt of Karnataka',
    category: 'Vocational',
    educationLevel: ['Vocational', 'Diploma'],
    maxFamilyIncome: 200000,
    eligibleStates: ['Karnataka'],
    eligibleCategories: ['All'],
    benefitAmount: '₹500 monthly stipend + free uniform & tool kits',
    description: 'Providing monthly financial stipend and training support to students enrolled in Government and Government-aided Industrial Training Institutes (ITIs) across Karnataka.',
    deadline: '2026-11-25',
    applicationUrl: 'https://itikar.karnataka.gov.in',
    sourceUrl: 'https://itikar.karnataka.gov.in',
    verificationDate: '2026-09-20',
    requiredDocuments: [
      'Admission Ticket & Bonafide Certificate',
      'SSLC Marks Card',
      'Aadhaar Card',
      'Bank Passbook'
    ],
    faqs: [
      { q: 'Is this applicable for private ITI students?', a: 'Only government and aided ITIs are covered under this direct stipend.' }
    ]
  }
];
