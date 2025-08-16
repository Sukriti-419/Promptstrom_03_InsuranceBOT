// Mock Australian Insurance Data
export interface PolicyData {
  id: string;
  memberAge: number;
  state: string;
  familySize: number;
  policyType: 'Life' | 'TPD' | 'Income Protection' | 'Health';
  policyTier: 'Basic' | 'Standard' | 'Premium' | 'Gold';
  annualPremium: number;
  coverageAmount: number;
  claimHistory: {
    claimAmount: number;
    claimStatus: 'Approved' | 'Pending' | 'Rejected';
    claimDate: string;
  }[];
  riskScore: number;
  paymentFrequency: 'Monthly' | 'Quarterly' | 'Annually';
}

export const mockInsuranceData: PolicyData[] = [
  {
    id: 'POL001',
    memberAge: 35,
    state: 'NSW',
    familySize: 3,
    policyType: 'Life',
    policyTier: 'Standard',
    annualPremium: 1200,
    coverageAmount: 250000,
    claimHistory: [],
    riskScore: 3,
    paymentFrequency: 'Monthly'
  },
  {
    id: 'POL002',
    memberAge: 42,
    state: 'VIC',
    familySize: 2,
    policyType: 'TPD',
    policyTier: 'Premium',
    annualPremium: 1800,
    coverageAmount: 400000,
    claimHistory: [
      {
        claimAmount: 15000,
        claimStatus: 'Approved',
        claimDate: '2023-06-15'
      }
    ],
    riskScore: 4,
    paymentFrequency: 'Annually'
  },
  {
    id: 'POL003',
    memberAge: 28,
    state: 'QLD',
    familySize: 1,
    policyType: 'Income Protection',
    policyTier: 'Basic',
    annualPremium: 800,
    coverageAmount: 50000,
    claimHistory: [],
    riskScore: 2,
    paymentFrequency: 'Monthly'
  },
  {
    id: 'POL004',
    memberAge: 45,
    state: 'WA',
    familySize: 4,
    policyType: 'Health',
    policyTier: 'Gold',
    annualPremium: 2400,
    coverageAmount: 100000,
    claimHistory: [
      {
        claimAmount: 8500,
        claimStatus: 'Approved',
        claimDate: '2023-08-22'
      },
      {
        claimAmount: 3200,
        claimStatus: 'Approved',
        claimDate: '2023-03-10'
      }
    ],
    riskScore: 5,
    paymentFrequency: 'Quarterly'
  },
  {
    id: 'POL005',
    memberAge: 31,
    state: 'SA',
    familySize: 2,
    policyType: 'Life',
    policyTier: 'Premium',
    annualPremium: 1500,
    coverageAmount: 300000,
    claimHistory: [],
    riskScore: 3,
    paymentFrequency: 'Monthly'
  },
  {
    id: 'POL006',
    memberAge: 38,
    state: 'NSW',
    familySize: 3,
    policyType: 'Income Protection',
    policyTier: 'Standard',
    annualPremium: 1100,
    coverageAmount: 75000,
    claimHistory: [
      {
        claimAmount: 12000,
        claimStatus: 'Pending',
        claimDate: '2023-11-05'
      }
    ],
    riskScore: 4,
    paymentFrequency: 'Annually'
  },
  {
    id: 'POL007',
    memberAge: 29,
    state: 'VIC',
    familySize: 1,
    policyType: 'TPD',
    policyTier: 'Basic',
    annualPremium: 900,
    coverageAmount: 200000,
    claimHistory: [],
    riskScore: 2,
    paymentFrequency: 'Monthly'
  },
  {
    id: 'POL008',
    memberAge: 52,
    state: 'QLD',
    familySize: 2,
    policyType: 'Health',
    policyTier: 'Premium',
    annualPremium: 2100,
    coverageAmount: 120000,
    claimHistory: [
      {
        claimAmount: 5600,
        claimStatus: 'Approved',
        claimDate: '2023-09-18'
      }
    ],
    riskScore: 6,
    paymentFrequency: 'Quarterly'
  }
];

export const australianStates = [
  'NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'
];

export const policyTypes = ['Life', 'TPD', 'Income Protection', 'Health'] as const;
export const policyTiers = ['Basic', 'Standard', 'Premium', 'Gold'] as const;

// Utility functions for data analysis
export const calculateClaimProbability = (age: number, riskScore: number, policyType: string): string => {
  let probability = 0;
  
  // Age factor
  if (age < 30) probability += 0.1;
  else if (age < 45) probability += 0.3;
  else probability += 0.5;
  
  // Risk score factor
  probability += (riskScore * 0.15);
  
  // Policy type factor
  if (policyType === 'Health') probability += 0.2;
  else if (policyType === 'Income Protection') probability += 0.15;
  
  if (probability < 0.3) return 'Low';
  else if (probability < 0.6) return 'Medium';
  else return 'High';
};

export const getRecommendedPolicies = (age: number, state: string, familySize: number): PolicyData[] => {
  return mockInsuranceData.filter(policy => {
    const ageDiff = Math.abs(policy.memberAge - age);
    const familyMatch = Math.abs(policy.familySize - familySize) <= 1;
    return ageDiff <= 10 && (policy.state === state || familyMatch);
  }).slice(0, 3);
};