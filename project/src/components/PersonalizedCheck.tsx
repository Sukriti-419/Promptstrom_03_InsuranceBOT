import React, { useState } from 'react';
import { User, MapPin, Heart, Users, Shield, CheckCircle, AlertTriangle, Calculator, TrendingUp } from 'lucide-react';
import { getRecommendedPolicies, calculateClaimProbability, australianStates } from '../data/mockData';

interface FormData {
  age: string;
  state: string;
  healthCondition: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  familySize: string;
  occupation: string;
  annualIncome: string;
  existingCoverage: string[];
  specificConcerns: string[];
}

interface Recommendation {
  policyType: string;
  priority: 'High' | 'Medium' | 'Low';
  reasoning: string;
  estimatedPremium: number;
  coverageSuggestion: number;
  riskLevel: string;
}

const PersonalizedCheck: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    age: '',
    state: '',
    healthCondition: 'Good',
    familySize: '',
    occupation: '',
    annualIncome: '',
    existingCoverage: [],
    specificConcerns: []
  });
  
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  const healthConditions = ['Excellent', 'Good', 'Fair', 'Poor'] as const;
  const occupations = [
    'Professional/Manager', 'Trades/Technical', 'Administrative', 'Sales/Service',
    'Education/Health', 'Manual Labor', 'Self-Employed', 'Retired', 'Other'
  ];
  
  const coverageTypes = ['Life Insurance', 'TPD Insurance', 'Income Protection', 'Health Insurance'];
  const concerns = [
    'Family Financial Security', 'Mortgage Protection', 'Income Replacement',
    'Medical Expenses', 'Disability Support', 'Business Protection'
  ];

  const handleInputChange = (field: keyof FormData, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleMultiSelect = (field: 'existingCoverage' | 'specificConcerns', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const generateRecommendations = (): Recommendation[] => {
    const age = parseInt(formData.age);
    const familySize = parseInt(formData.familySize);
    const income = parseInt(formData.annualIncome);
    
    const recommendations: Recommendation[] = [];

    // Life Insurance Analysis
    if (!formData.existingCoverage.includes('Life Insurance')) {
      let priority: 'High' | 'Medium' | 'Low' = 'Medium';
      let reasoning = '';
      
      if (familySize > 1 && age < 60) {
        priority = 'High';
        reasoning = 'Essential for family financial security. Your family depends on your income, making life insurance critical protection within your super fund.';
      } else if (age < 45) {
        reasoning = 'Recommended for future family planning and debt protection. Premiums are lower at younger ages through superannuation.';
      } else {
        priority = 'Low';
        reasoning = 'Consider if you have dependents or significant debts. Super-based life insurance offers cost-effective coverage.';
      }

      recommendations.push({
        policyType: 'Life Insurance',
        priority,
        reasoning,
        estimatedPremium: calculatePremium('Life', age, formData.healthCondition, income),
        coverageSuggestion: Math.min(income * 10, 1000000), // 10x income cap at $1M
        riskLevel: calculateClaimProbability(age, getRiskScore(formData.healthCondition, formData.occupation), 'Life')
      });
    }

    // TPD Insurance Analysis
    if (!formData.existingCoverage.includes('TPD Insurance')) {
      let priority: 'High' | 'Medium' | 'Low' = 'Medium';
      let reasoning = '';

      if (['Manual Labor', 'Trades/Technical'].includes(formData.occupation)) {
        priority = 'High';
        reasoning = 'Critical for physical occupations. Higher injury risk requires comprehensive TPD coverage through your superannuation fund.';
      } else if (age > 50) {
        priority = 'High';
        reasoning = 'Increased disability risk with age. Essential protection for maintaining lifestyle if permanently unable to work.';
      } else {
        reasoning = 'Important protection against permanent disability affecting your ability to work. Super funds offer competitive TPD rates.';
      }

      recommendations.push({
        policyType: 'TPD Insurance',
        priority,
        reasoning,
        estimatedPremium: calculatePremium('TPD', age, formData.healthCondition, income),
        coverageSuggestion: Math.min(income * 8, 800000),
        riskLevel: calculateClaimProbability(age, getRiskScore(formData.healthCondition, formData.occupation), 'TPD')
      });
    }

    // Income Protection Analysis
    if (!formData.existingCoverage.includes('Income Protection')) {
      let priority: 'High' | 'Medium' | 'Low' = 'High';
      let reasoning = 'Essential for maintaining lifestyle during temporary disability or illness. Superannuation income protection covers up to 75% of income.';

      if (formData.occupation === 'Self-Employed') {
        reasoning += ' Particularly important for self-employed individuals with no employer sick leave benefits.';
      }

      if (formData.specificConcerns.includes('Income Replacement')) {
        priority = 'High';
        reasoning += ' Directly addresses your concern about income replacement during periods of incapacity.';
      }

      recommendations.push({
        policyType: 'Income Protection',
        priority,
        reasoning,
        estimatedPremium: calculatePremium('Income Protection', age, formData.healthCondition, income),
        coverageSuggestion: Math.round(income * 0.75), // 75% of income
        riskLevel: calculateClaimProbability(age, getRiskScore(formData.healthCondition, formData.occupation), 'Income Protection')
      });
    }

    // Health Insurance Analysis
    if (!formData.existingCoverage.includes('Health Insurance')) {
      let priority: 'High' | 'Medium' | 'Low' = 'Medium';
      let reasoning = 'Complements Medicare with private hospital cover and extras like dental, physio. Not typically offered through superannuation.';

      if (formData.healthCondition === 'Fair' || formData.healthCondition === 'Poor') {
        priority = 'High';
        reasoning = 'Highly recommended given health status. Provides access to private healthcare and shorter wait times for treatment.';
      } else if (familySize > 2) {
        priority = 'High';
        reasoning = 'Family health insurance provides comprehensive coverage and peace of mind for all family members.';
      }

      if (formData.specificConcerns.includes('Medical Expenses')) {
        priority = 'High';
        reasoning += ' Directly addresses your concern about managing medical expenses effectively.';
      }

      recommendations.push({
        policyType: 'Health Insurance',
        priority,
        reasoning,
        estimatedPremium: calculatePremium('Health', age, formData.healthCondition, income),
        coverageSuggestion: 100000, // Standard health coverage
        riskLevel: calculateClaimProbability(age, getRiskScore(formData.healthCondition, formData.occupation), 'Health')
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  const getRiskScore = (health: string, occupation: string): number => {
    let score = 5; // Base score
    
    // Health factor
    switch (health) {
      case 'Excellent': score -= 2; break;
      case 'Good': score -= 1; break;
      case 'Fair': score += 1; break;
      case 'Poor': score += 3; break;
    }
    
    // Occupation factor
    if (['Manual Labor', 'Trades/Technical'].includes(occupation)) {
      score += 2;
    } else if (['Professional/Manager', 'Administrative'].includes(occupation)) {
      score -= 1;
    }
    
    return Math.max(1, Math.min(10, score));
  };

  const calculatePremium = (type: string, age: number, health: string, income: number): number => {
    let basePremium = 1000;
    
    // Type multiplier
    switch (type) {
      case 'Life': basePremium = 800; break;
      case 'TPD': basePremium = 600; break;
      case 'Income Protection': basePremium = 1200; break;
      case 'Health': basePremium = 1800; break;
    }

    // Age multiplier
    const ageMultiplier = age < 30 ? 0.8 : age < 45 ? 1.0 : age < 60 ? 1.5 : 2.0;
    
    // Health multiplier
    const healthMultiplier = {
      'Excellent': 0.9,
      'Good': 1.0,
      'Fair': 1.3,
      'Poor': 1.8
    }[health];

    // Income multiplier (higher income = higher coverage = higher premium)
    const incomeMultiplier = income > 100000 ? 1.3 : income > 60000 ? 1.1 : 0.9;

    return Math.round(basePremium * ageMultiplier * healthMultiplier * incomeMultiplier);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const recs = generateRecommendations();
    setRecommendations(recs);
    setShowRecommendations(true);
  };

  const getPriorityColor = (priority: 'High' | 'Medium' | 'Low') => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const resetForm = () => {
    setShowRecommendations(false);
    setFormData({
      age: '',
      state: '',
      healthCondition: 'Good',
      familySize: '',
      occupation: '',
      annualIncome: '',
      existingCoverage: [],
      specificConcerns: []
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Personalized Insurance Check</h2>
        <p className="mt-2 text-gray-600">
          Get tailored Australian superannuation insurance recommendations based on your personal situation
        </p>
      </div>

      {!showRecommendations ? (
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Personal Information */}
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <User className="mr-2 text-blue-600" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="18"
                    max="80"
                    placeholder="Enter your age"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline w-4 h-4 mr-1" />
                    Australian State
                  </label>
                  <select
                    required
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select State</option>
                    {australianStates.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="inline w-4 h-4 mr-1" />
                    Family Size (including yourself)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.familySize}
                    onChange={(e) => handleInputChange('familySize', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                    max="10"
                    placeholder="Number of dependents + you"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Annual Income ($)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.annualIncome}
                    onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                    step="1000"
                    placeholder="Your gross annual income"
                  />
                </div>
              </div>
            </div>

            {/* Health and Occupation */}
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <Heart className="mr-2 text-red-500" />
                Health & Occupation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Health Condition
                  </label>
                  <select
                    value={formData.healthCondition}
                    onChange={(e) => handleInputChange('healthCondition', e.target.value as any)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {healthConditions.map(condition => (
                      <option key={condition} value={condition}>{condition}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Occupation Category
                  </label>
                  <select
                    required
                    value={formData.occupation}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Occupation</option>
                    {occupations.map(occupation => (
                      <option key={occupation} value={occupation}>{occupation}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Existing Coverage */}
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <Shield className="mr-2 text-green-600" />
                Current Insurance Coverage
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  What insurance do you currently have through your super fund or privately? (Select all that apply)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {coverageTypes.map(type => (
                    <label key={type} className="flex items-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.existingCoverage.includes(type)}
                        onChange={() => handleMultiSelect('existingCoverage', type)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-3 text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Specific Concerns */}
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <AlertTriangle className="mr-2 text-orange-600" />
                Financial Protection Priorities
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  What are your main financial concerns that insurance should address? (Select all that apply)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {concerns.map(concern => (
                    <label key={concern} className="flex items-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.specificConcerns.includes(concern)}
                        onChange={() => handleMultiSelect('specificConcerns', concern)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-3 text-sm text-gray-700">{concern}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl"
            >
              <Calculator className="inline w-5 h-5 mr-2" />
              Get My Personalized Insurance Recommendations
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-blue-800">Your Insurance Profile Summary</h3>
              <button
                onClick={resetForm}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                New Assessment
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-blue-600 font-medium">Age:</span> {formData.age} years
              </div>
              <div>
                <span className="text-blue-600 font-medium">State:</span> {formData.state}
              </div>
              <div>
                <span className="text-blue-600 font-medium">Family:</span> {formData.familySize} members
              </div>
              <div>
                <span className="text-blue-600 font-medium">Health:</span> {formData.healthCondition}
              </div>
              <div>
                <span className="text-blue-600 font-medium">Occupation:</span> {formData.occupation}
              </div>
              <div>
                <span className="text-blue-600 font-medium">Income:</span> ${parseInt(formData.annualIncome).toLocaleString()}
              </div>
              <div>
                <span className="text-blue-600 font-medium">Current Policies:</span> {formData.existingCoverage.length || 'None'}
              </div>
              <div>
                <span className="text-blue-600 font-medium">Key Concerns:</span> {formData.specificConcerns.length || 'None'}
              </div>
            </div>
          </div>

          {/* Total Cost Summary */}
          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="mr-2 text-purple-600" />
              Total Recommended Annual Premium
            </h3>
            <div className="text-3xl font-bold text-purple-600">
              ${recommendations.reduce((sum, rec) => sum + rec.estimatedPremium, 0).toLocaleString()}
            </div>
            <p className="text-gray-600 mt-2">
              Across {recommendations.length} recommended policies ({recommendations.filter(r => r.priority === 'High').length} high priority)
            </p>
          </div>

          {/* Recommendations */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Your Personalized Superannuation Insurance Recommendations</h3>
            
            {recommendations.map((rec, index) => (
              <div key={rec.policyType} className="bg-white p-6 rounded-xl shadow-lg border hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Shield className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900">{rec.policyType}</h4>
                      <p className="text-sm text-gray-600">Australian Superannuation Coverage</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(rec.priority)}`}>
                      {rec.priority} Priority
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Estimated Annual Premium</p>
                    <p className="text-2xl font-bold text-green-600">${rec.estimatedPremium.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Through your super fund</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Suggested Coverage</p>
                    <p className="text-2xl font-bold text-blue-600">${rec.coverageSuggestion.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Maximum benefit amount</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Claim Risk Level</p>
                    <p className={`text-2xl font-bold ${getRiskColor(rec.riskLevel)}`}>{rec.riskLevel}</p>
                    <p className="text-xs text-gray-500">Based on your profile</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="font-medium text-blue-800 mb-2">Why This Is Recommended For You:</h5>
                  <p className="text-blue-700 text-sm leading-relaxed">{rec.reasoning}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Important Notes */}
          <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-xl">
            <h4 className="font-semibold text-yellow-800 mb-3 flex items-center">
              <AlertTriangle className="mr-2" />
              Important Notes for Australian Superannuation Members
            </h4>
            <ul className="text-yellow-700 text-sm space-y-2">
              <li>• These recommendations are based on your provided information and Australian insurance industry data</li>
              <li>• Superannuation insurance premiums are typically tax-deductible and paid from your super balance</li>
              <li>• Consider how insurance premiums may impact your retirement savings over time</li>
              <li>• Default insurance through super may be cheaper but could have limited coverage</li>
              <li>• Review your insurance needs annually or when your circumstances change</li>
              <li>• Consult with a licensed financial advisor for personalized advice specific to your situation</li>
              <li>• Compare policies from different super funds to find the best value and coverage</li>
            </ul>
          </div>

          {/* Next Steps */}
          <div className="bg-green-50 border border-green-200 p-6 rounded-xl">
            <h4 className="font-semibold text-green-800 mb-3 flex items-center">
              <CheckCircle className="mr-2" />
              Recommended Next Steps
            </h4>
            <ol className="text-green-700 text-sm space-y-2">
              <li>1. Review your current super fund's insurance options and premiums</li>
              <li>2. Compare these recommendations with your existing coverage</li>
              <li>3. Use our Premium Erosion tool to see long-term impact on retirement savings</li>
              <li>4. Consider speaking with your super fund about optimizing your insurance within super</li>
              <li>5. Book a consultation with a qualified financial advisor for detailed planning</li>
              <li>6. Review and update your beneficiary details if you increase coverage</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalizedCheck;