export interface Scheme {
  id: string;
  name: string;
  department: string;
  category: 'Central' | 'State (Karnataka)' | 'State (Other)' | 'Minority' | 'Disability' | 'Women & Girls' | 'SC/ST/OBC' | 'Vocational' | 'Corporate & CSR';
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
  },
  {
    id: 'central-sector-scheme-csss',
    name: 'Central Sector Scheme of Scholarship for College and University Students (CSSS)',
    department: 'Department of Higher Education, Ministry of Education, Govt of India',
    category: 'Central',
    educationLevel: ['Undergraduate', 'Postgraduate', 'Professional'],
    maxFamilyIncome: 450000,
    minMarksPercentage: 80,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    benefitAmount: '₹12,000/year at graduation level for 3 years; ₹20,000/year at post-graduation level',
    description: 'Providing financial support to meritorious students from low-income families to meet part of their day-to-day expenses while pursuing higher studies after Class 12th.',
    deadline: '2026-11-30',
    applicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.myscheme.gov.in/schemes/csss',
    verificationDate: '2026-09-12',
    requiredDocuments: [
      'Class 12th Board Marksheet (Top 20th percentile)',
      'Income Certificate issued by Revenue Authority',
      'Aadhaar Card copy',
      'College Bonafide Certificate & Fee Receipt'
    ],
    faqs: [
      { q: 'Is this renewable every academic year?', a: 'Yes, requires 50% marks and 75% attendance in annual college exams.' }
    ]
  },
  {
    id: 'up-postmatric-scholarship',
    name: 'Uttar Pradesh Dashmottar Post Matric Scholarship & Fee Reimbursement',
    department: 'Social Welfare Department, Government of Uttar Pradesh',
    category: 'State (Other)',
    educationLevel: ['Diploma', 'Undergraduate', 'Postgraduate', 'Professional'],
    maxFamilyIncome: 250000,
    minMarksPercentage: 50,
    eligibleStates: ['Uttar Pradesh'],
    eligibleCategories: ['General', 'OBC', 'SC', 'ST', 'Minority', 'EWS'],
    benefitAmount: 'Full non-refundable college fee reimbursement + Monthly maintenance allowance',
    description: 'State flagship scholarship program reimbursing college tuition fees for UP domicile students enrolled in universities, medical, engineering, and polytechnic institutes.',
    deadline: '2026-12-20',
    applicationUrl: 'https://scholarship.up.gov.in',
    sourceUrl: 'https://scholarship.up.gov.in',
    verificationDate: '2026-10-02',
    requiredDocuments: [
      'UP Domicile / Residence Certificate',
      'Income Certificate (verified via eDistrict UP)',
      'Caste Certificate (for OBC/SC/ST)',
      'College Fee Receipt & Bonafide Form',
      'High School & Intermediate Marksheets'
    ],
    faqs: [
      { q: 'Can UP domicile students studying outside UP apply?', a: 'Yes, if enrolled in a recognized institution outside UP, select "Other State" option on portal.' }
    ]
  },
  {
    id: 'mahadbt-postmatric-scholarship',
    name: 'MahaDBT Post-Matric Tuition & Exam Fee Scholarship (Maharashtra)',
    department: 'Social Justice and Special Assistance, Govt of Maharashtra',
    category: 'State (Other)',
    educationLevel: ['Undergraduate', 'Postgraduate', 'Diploma', 'Professional'],
    maxFamilyIncome: 250000,
    minMarksPercentage: 50,
    eligibleStates: ['Maharashtra'],
    eligibleCategories: ['OBC', 'SC', 'ST', 'EWS'],
    benefitAmount: '100% Tuition Fee & Examination Fee reimbursement for SC/ST; 50% for OBC/EBC',
    description: 'Direct Benefit Transfer scheme supporting higher technical and professional education fees across Maharashtra universities and colleges.',
    deadline: '2026-12-31',
    applicationUrl: 'https://mahadbt.maharashtra.gov.in',
    sourceUrl: 'https://mahadbt.maharashtra.gov.in',
    verificationDate: '2026-09-25',
    requiredDocuments: [
      'Maharashtra Domicile Certificate',
      'Caste Validity Certificate (Mandatory for professional courses)',
      'Competent Authority Income Certificate',
      'Previous Year Marksheet & CAP Allotment Letter'
    ],
    faqs: [
      { q: 'Is Caste Validity Certificate required at application?', a: 'Yes, especially for engineering, medical, and pharmacy courses.' }
    ]
  },
  {
    id: 'bihar-postmatric-pms',
    name: 'Bihar Post Matric Scholarship Portal Scheme (PMS Online)',
    department: 'Education Department, Government of Bihar',
    category: 'State (Other)',
    educationLevel: ['Diploma', 'Undergraduate', 'Postgraduate', 'Vocational'],
    maxFamilyIncome: 300000,
    minMarksPercentage: 50,
    eligibleStates: ['Bihar'],
    eligibleCategories: ['OBC', 'SC', 'ST'],
    benefitAmount: 'Tuition fees + maintenance stipend directly into student Aadhaar-seeded bank account',
    description: 'Special portal created by Bihar government to fast-track scholarship disbursement for backward and scheduled caste students within and outside Bihar.',
    deadline: '2026-11-28',
    applicationUrl: 'https://pmsonline.bih.nic.in',
    sourceUrl: 'https://pmsonline.bih.nic.in',
    verificationDate: '2026-09-18',
    requiredDocuments: [
      'Bihar Residential Certificate',
      'Current Financial Year Income Certificate',
      'Caste Certificate',
      'Bonafide Certificate on College Letterhead',
      'Fee Structure & Last Exam Marksheet'
    ],
    faqs: [
      { q: 'How long does institution verification take?', a: 'Institutions verify applications within 14 days before district nodal approval.' }
    ]
  },
  {
    id: 'svmcm-westbengal',
    name: 'Swami Vivekananda Merit-cum-Means Scholarship (SVMCM West Bengal)',
    department: 'Higher Education Department, Govt of West Bengal',
    category: 'State (Other)',
    educationLevel: ['School', 'Undergraduate', 'Postgraduate', 'Diploma', 'Professional'],
    maxFamilyIncome: 250000,
    minMarksPercentage: 60,
    eligibleStates: ['West Bengal'],
    eligibleCategories: ['All'],
    benefitAmount: '₹12,000 to ₹60,000 per annum depending on course level (Degree, Medical, Engineering)',
    description: 'Empowering meritorious students of economically weaker sections in West Bengal pursuing higher secondary, undergraduate, and postgraduate studies.',
    deadline: '2026-12-15',
    applicationUrl: 'https://svmcm.wbhed.gov.in',
    sourceUrl: 'https://svmcm.wbhed.gov.in',
    verificationDate: '2026-09-30',
    requiredDocuments: [
      'Madhyamik / HS examination mark sheet',
      'Income Certificate issued by BDO/SDO/Joint BDO',
      'West Bengal Domicile proof (Ration card / Voter card / Aadhaar)',
      'Admission fee receipt & Bank passbook'
    ],
    faqs: [
      { q: 'What is the cutoff percentage for Class 10/12 passouts?', a: 'Minimum 60% aggregate in the qualifying board examination.' }
    ]
  },
  {
    id: 'reliance-ug-scholarship',
    name: 'Reliance Foundation Undergraduate Scholarships',
    department: 'Reliance Foundation (CSR Initiative)',
    category: 'Corporate & CSR',
    educationLevel: ['Undergraduate'],
    maxFamilyIncome: 1500000,
    minMarksPercentage: 60,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    benefitAmount: 'Up to ₹2,00,000 over the duration of degree + Mentorship & Leadership development',
    description: 'Supporting 5,000 meritorious undergraduate students each year across all disciplines, offering financial grant, networking, and soft-skills bootcamps.',
    deadline: '2026-11-20',
    applicationUrl: 'https://www.scholarships.reliancefoundation.org',
    sourceUrl: 'https://www.reliancefoundation.org/our-work/education/scholarships',
    verificationDate: '2026-10-01',
    requiredDocuments: [
      'Class 12th Marksheet (>= 60%)',
      'Proof of admission in full-time 1st year undergraduate degree',
      'Family Income Proof (ITR / Income Certificate / Salary Slip)',
      'Aadhaar Card'
    ],
    faqs: [
      { q: 'Is there an aptitude test?', a: 'Yes, an online 60-minute aptitude test is conducted for shortlisted candidates.' }
    ]
  },
  {
    id: 'tata-trusts-means-grant',
    name: 'Tata Trusts Means-Grant for Higher Education & Professional Courses',
    department: 'Tata Trusts Philanthropic Division',
    category: 'Corporate & CSR',
    educationLevel: ['Undergraduate', 'Postgraduate', 'Professional'],
    maxFamilyIncome: 500000,
    minMarksPercentage: 60,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    benefitAmount: 'Partial to full college tuition fee grant (typically ₹30,000 to ₹75,000/year)',
    description: 'Need-based financial grants to underprivileged students pursuing professional courses (Engineering, Medicine, Pharmacy, Nursing, Law) in recognized Indian institutions.',
    deadline: '2026-12-05',
    applicationUrl: 'https://www.tatatrusts.org',
    sourceUrl: 'https://www.tatatrusts.org/our-work/education/individual-grants-programme',
    verificationDate: '2026-09-10',
    requiredDocuments: [
      'Official Fee Structure letter from College',
      'Current & Past Marksheets',
      'Family Income Proof (< ₹5 Lakhs p.a.)',
      'Cancelled Cheque / Bank Passbook of Institution or Student'
    ],
    faqs: [
      { q: 'Are funds disbursed directly to college or student?', a: 'Depending on institute rules, funds are wired directly to the college account or student bank account.' }
    ]
  },
  {
    id: 'hdfc-badhte-kadam',
    name: "HDFC Bank Parivartan's Educational Crisis Support / Badhte Kadam",
    department: 'HDFC Bank Parivartan CSR Program',
    category: 'Corporate & CSR',
    educationLevel: ['School', 'Undergraduate', 'Postgraduate', 'Diploma', 'Professional'],
    maxFamilyIncome: 600000,
    minMarksPercentage: 55,
    eligibleStates: ['All'],
    eligibleCategories: ['All'],
    benefitAmount: 'Up to ₹75,000 one-time grant for tuition fees and study materials',
    description: 'Supporting students from economically vulnerable backgrounds who are facing financial hardship, ensuring they can continue education without dropping out.',
    deadline: '2026-11-15',
    applicationUrl: 'https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility',
    sourceUrl: 'https://www.buddy4study.com/page/hdfc-bank-parivartans-ecss-programme',
    verificationDate: '2026-08-30',
    requiredDocuments: [
      'Previous Academic Marksheet (>= 55%)',
      'Admission Letter & Fee Receipt for Current Academic Year',
      'Income Certificate / BPL Card / Salary Slip',
      'Crisis Proof (Medical emergency / Loss of earning parent, if applicable)'
    ],
    faqs: [
      { q: 'Can students who received other scholarships apply?', a: 'Yes, if other funding does not cover total institutional tuition costs.' }
    ]
  },
  {
    id: 'ongc-foundation-scholarship',
    name: 'ONGC Foundation Scholarship for Meritorious SC/ST/OBC Students',
    department: 'ONGC Foundation (CSR initiative of Oil and Natural Gas Corporation Ltd)',
    category: 'Corporate & CSR',
    educationLevel: ['Undergraduate', 'Postgraduate', 'Professional'],
    maxFamilyIncome: 200000,
    minMarksPercentage: 60,
    eligibleStates: ['All'],
    eligibleCategories: ['OBC', 'SC', 'ST'],
    benefitAmount: '₹48,000 per annum (₹4,000 per month)',
    description: 'Financial assistance to students enrolled in 1st year of Engineering, MBBS, MBA, or Master in Geophysics/Geology across top universities in India.',
    deadline: '2026-12-10',
    applicationUrl: 'https://www.ongcscholar.org',
    sourceUrl: 'https://www.ongcscholar.org',
    verificationDate: '2026-09-08',
    requiredDocuments: [
      'Class 12th Marks Sheet (for UG) / Graduation Marksheet (for PG)',
      'Caste Certificate (SC/ST/OBC-NCL)',
      'Income Certificate (Family income <= 2 Lakhs p.a.)',
      'Bank Account details linked with Aadhaar (ECS mandate)'
    ],
    faqs: [
      { q: 'What age limit applies?', a: 'Maximum 30 years as of the application cut-off date.' }
    ]
  }
];

