import { Scheme } from '../data/schemes';

export interface UserProfile {
  age?: number;
  state: string;
  category: 'General' | 'OBC' | 'SC' | 'ST' | 'Minority' | 'EWS';
  annualIncome: number;
  educationLevel: 'School' | 'Diploma' | 'Undergraduate' | 'Postgraduate' | 'PhD' | 'Vocational';
  marksPercentage: number;
  gender: 'Female' | 'Male' | 'Transgender';
  isDisability: boolean;
}

export interface EligibilityResult {
  scheme: Scheme;
  status: 'eligible' | 'potential' | 'ineligible';
  matchedCriteria: string[];
  missingCriteria: string[];
  failedCriteria: string[];
  matchScore: number; // 0 to 100
}

export function evaluateSchemeEligibility(profile: UserProfile, scheme: Scheme): EligibilityResult {
  const matchedCriteria: string[] = [];
  const missingCriteria: string[] = [];
  const failedCriteria: string[] = [];
  let scorePoints = 0;
  let totalPoints = 0;

  // 1. Income check
  totalPoints += 25;
  if (profile.annualIncome <= scheme.maxFamilyIncome) {
    matchedCriteria.push(`Family Income (₹${profile.annualIncome.toLocaleString()} is within limit of ₹${scheme.maxFamilyIncome.toLocaleString()})`);
    scorePoints += 25;
  } else {
    failedCriteria.push(`Family Income (₹${profile.annualIncome.toLocaleString()} exceeds maximum limit of ₹${scheme.maxFamilyIncome.toLocaleString()})`);
  }

  // 2. Education level check
  totalPoints += 25;
  if (scheme.educationLevel.includes(profile.educationLevel) || scheme.educationLevel.includes('All' as any)) {
    matchedCriteria.push(`Education Level (${profile.educationLevel} matches scheme requirement)`);
    scorePoints += 25;
  } else {
    failedCriteria.push(`Education Level (Scheme requires ${scheme.educationLevel.join(', ')}, you are in ${profile.educationLevel})`);
  }

  // 3. State / Domicile check
  totalPoints += 15;
  if (scheme.eligibleStates.includes('All') || scheme.eligibleStates.includes(profile.state)) {
    matchedCriteria.push(`Domicile State (${profile.state} is eligible)`);
    scorePoints += 15;
  } else {
    failedCriteria.push(`Domicile State (Restricted to ${scheme.eligibleStates.join(', ')}, your state is ${profile.state})`);
  }

  // 4. Category check
  totalPoints += 15;
  if (scheme.eligibleCategories.includes('All') || scheme.eligibleCategories.includes(profile.category)) {
    matchedCriteria.push(`Social Category (${profile.category} matches eligibility)`);
    scorePoints += 15;
  } else {
    failedCriteria.push(`Social Category (Scheme is for ${scheme.eligibleCategories.join(', ')}, you selected ${profile.category})`);
  }

  // 5. Marks check
  if (scheme.minMarksPercentage !== undefined) {
    totalPoints += 10;
    if (profile.marksPercentage >= scheme.minMarksPercentage) {
      matchedCriteria.push(`Academic Marks (${profile.marksPercentage}% meets minimum ${scheme.minMarksPercentage}%)`);
      scorePoints += 10;
    } else {
      failedCriteria.push(`Academic Marks (${profile.marksPercentage}% is below required ${scheme.minMarksPercentage}%)`);
    }
  }

  // 6. Gender check
  if (scheme.genderRequirement && scheme.genderRequirement !== 'All') {
    totalPoints += 10;
    if (profile.gender === scheme.genderRequirement) {
      matchedCriteria.push(`Gender Criteria (${scheme.genderRequirement} only)`);
      scorePoints += 10;
    } else {
      failedCriteria.push(`Gender Criteria (Scheme is exclusively for ${scheme.genderRequirement})`);
    }
  }

  // 7. Disability check
  if (scheme.disabilityEligible) {
    totalPoints += 10;
    if (profile.isDisability) {
      matchedCriteria.push(`Disability Status (Special provision met)`);
      scorePoints += 10;
    } else {
      failedCriteria.push(`Disability Status (Requires benchmark disability certification)`);
    }
  }

  // 8. Age check (evaluated when scheme defines minAge or maxAge)
  if (typeof profile.age === 'number' && profile.age > 0) {
    if (scheme.maxAge !== undefined && profile.age > scheme.maxAge) {
      failedCriteria.push(`Age (${profile.age} years exceeds maximum permissible age of ${scheme.maxAge} years)`);
    } else if (scheme.minAge !== undefined && profile.age < scheme.minAge) {
      failedCriteria.push(`Age (${profile.age} years is below minimum required age of ${scheme.minAge} years)`);
    } else if (scheme.maxAge !== undefined || scheme.minAge !== undefined) {
      matchedCriteria.push(`Age Requirement (${profile.age} years meets criteria up to ${scheme.maxAge || 35} years)`);
      scorePoints += 10;
      totalPoints += 10;
    }
  }

  const matchScore = Math.round((scorePoints / Math.max(totalPoints, 1)) * 100);

  let status: 'eligible' | 'potential' | 'ineligible';
  if (failedCriteria.length > 0) {
    status = 'ineligible';
  } else if (matchScore >= 80 && missingCriteria.length === 0) {
    status = 'eligible';
  } else {
    status = 'potential';
  }

  return {
    scheme,
    status,
    matchedCriteria,
    missingCriteria,
    failedCriteria,
    matchScore
  };
}

export function evaluateAllSchemes(profile: UserProfile, schemes: Scheme[]): EligibilityResult[] {
  return schemes.map(scheme => evaluateSchemeEligibility(profile, scheme)).sort((a, b) => b.matchScore - a.matchScore);
}
