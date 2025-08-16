import React, { useState } from 'react';
import { Sliders, Calculator, DollarSign, TrendingUp } from 'lucide-react';

const ScenarioSimulator: React.FC = () => {
  const [riskScore, setRiskScore] = useState(5);
  const [policyTier, setPolicyTier] = useState(2); // 0: Basic, 1: Standard, 2: Premium, 3: Gold
  const [age, setAge] = useState(35);
  const [coverageAmount, setCoverageAmount] = useState(250000);

  const tierNames = ['Basic', 'Standard', 'Premium', 'Gold'];
  const tierMultipliers = [0.8, 1.0, 1.4, 1.8];
  const riskMultipliers = [0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2];

  // Base premium calculation
  const basePremium = 800;
  const ageMultiplier = age < 30 ? 0.8 : age < 45 ? 1.0 : age < 60 ? 1.5 : 2.0;
  const coverageMultiplier = coverageAmount / 250000;

  const calculatedPremium = Math.round(
    basePremium * 
    ageMultiplier * 
    tierMultipliers[policyTier] * 
    riskMultipliers[riskScore - 1] * 
    coverageMultiplier
  );

  const calculatedPayout = Math.round(coverageAmount * (0.7 + (policyTier * 0.1)));

  const getRiskLevel = (score: number): { level: string; color: string } => {
    if (score <= 3) return { level: 'Low Risk', color: 'text-green-600' };
    if (score <= 6) return { level: 'Medium Risk', color: 'text-yellow-600' };
    return { level: 'High Risk', color: 'text-red-600' };
  };

  const getClaimProbability = (): number => {
    let probability = 0.1; // Base 10%
    
    // Age factor
    if (age < 30) probability += 0.05;
    else if (age >= 45) probability += 0.15;
    else if (age >= 60) probability += 0.3;
    
    // Risk score factor
    probability += (riskScore * 0.03);
    
    // Tier factor (better tiers have slightly higher claim approval rates)
    probability += (policyTier * 0.02);
    
    return Math.min(probability, 0.8) * 100; // Cap at 80%
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Insurance Scenario Simulator</h2>
        <p className="mt-2 text-gray-600">
          Adjust parameters to see how premiums and payouts change for Australian super insurance
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-6 flex items-center">
            <Sliders className="mr-2" />
            Adjust Parameters
          </h3>

          <div className="space-y-6">
            {/* Age Slider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age: {age} years
              </label>
              <input
                type="range"
                min="18"
                max="70"
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>18</span>
                <span>70</span>
              </div>
            </div>

            {/* Risk Score Slider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Risk Score: {riskScore}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={riskScore}
                onChange={(e) => setRiskScore(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low Risk</span>
                <span>High Risk</span>
              </div>
              <p className={`text-sm mt-1 font-medium ${getRiskLevel(riskScore).color}`}>
                {getRiskLevel(riskScore).level}
              </p>
            </div>

            {/* Policy Tier Slider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Policy Tier: {tierNames[policyTier]}
              </label>
              <input
                type="range"
                min="0"
                max="3"
                value={policyTier}
                onChange={(e) => setPolicyTier(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Basic</span>
                <span>Gold</span>
              </div>
            </div>

            {/* Coverage Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Coverage Amount: ${coverageAmount.toLocaleString()}
              </label>
              <input
                type="range"
                min="50000"
                max="1000000"
                step="25000"
                value={coverageAmount}
                onChange={(e) => setCoverageAmount(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>$50K</span>
                <span>$1M</span>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {/* Premium Card */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold flex items-center mb-4">
              <DollarSign className="mr-2" />
              Estimated Annual Premium
            </h3>
            <div className="text-3xl font-bold mb-2">
              ${calculatedPremium.toLocaleString()}
            </div>
            <p className="text-blue-100">
              {tierNames[policyTier]} tier coverage for ${coverageAmount.toLocaleString()}
            </p>
          </div>

          {/* Payout Card */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold flex items-center mb-4">
              <TrendingUp className="mr-2" />
              Expected Payout
            </h3>
            <div className="text-3xl font-bold mb-2">
              ${calculatedPayout.toLocaleString()}
            </div>
            <p className="text-green-100">
              Estimated claim payout amount
            </p>
          </div>

          {/* Analysis Card */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Calculator className="mr-2" />
              Risk Analysis
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Claim Probability</span>
                <span className="font-semibold">{getClaimProbability().toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Premium to Coverage Ratio</span>
                <span className="font-semibold">
                  {((calculatedPremium / coverageAmount) * 100).toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Risk Category</span>
                <span className={`font-semibold ${getRiskLevel(riskScore).color}`}>
                  {getRiskLevel(riskScore).level}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Age Group</span>
                <span className="font-semibold">
                  {age < 30 ? 'Young Adult' : age < 45 ? 'Adult' : age < 60 ? 'Middle-aged' : 'Senior'}
                </span>
              </div>
            </div>
          </div>

          {/* Recommendation */}
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Recommendation</h4>
            <p className="text-yellow-700 text-sm">
              {riskScore <= 3 && policyTier >= 1
                ? "Your current configuration offers good value for low-risk profiles. Consider maintaining this level of coverage."
                : riskScore > 6 && policyTier < 2
                ? "Given your higher risk profile, consider upgrading to Premium or Gold tier for better coverage and claim support."
                : age >= 45 && calculatedPremium < 2000
                ? "This appears to be cost-effective coverage for your age group. Review annually as premiums may increase."
                : "Review your coverage needs and consider speaking with a financial advisor for personalized recommendations."
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScenarioSimulator;