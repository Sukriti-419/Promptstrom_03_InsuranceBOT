import React, { useState } from 'react';
import { Filter, TrendingUp, TrendingDown, DollarSign, Shield } from 'lucide-react';
import { mockInsuranceData, australianStates, policyTypes, policyTiers, calculateClaimProbability } from '../data/mockData';

const PolicyComparison: React.FC = () => {
  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    state: '',
    policyType: '',
    tier: '',
    maxPremium: '',
  });

  const filteredData = mockInsuranceData.filter(policy => {
    return (
      (!filters.state || policy.state === filters.state) &&
      (!filters.policyType || policy.policyType === filters.policyType) &&
      (!filters.tier || policy.policyTier === filters.tier) &&
      (!filters.maxPremium || policy.annualPremium <= parseInt(filters.maxPremium))
    );
  });

  const handlePolicySelect = (policyId: string) => {
    setSelectedPolicies(prev => {
      if (prev.includes(policyId)) {
        return prev.filter(id => id !== policyId);
      } else if (prev.length < 3) {
        return [...prev, policyId];
      }
      return prev;
    });
  };

  const selectedPolicyData = selectedPolicies.map(id => 
    mockInsuranceData.find(policy => policy.id === id)
  ).filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Policy Comparison Dashboard</h2>
        <p className="mt-2 text-gray-600">Compare Australian superannuation insurance policies side by side</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Filter className="mr-2" />
          Filter Policies
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={filters.state}
            onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value }))}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All States</option>
            {australianStates.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          
          <select
            value={filters.policyType}
            onChange={(e) => setFilters(prev => ({ ...prev, policyType: e.target.value }))}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Policy Types</option>
            {policyTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          
          <select
            value={filters.tier}
            onChange={(e) => setFilters(prev => ({ ...prev, tier: e.target.value }))}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Tiers</option>
            {policyTiers.map(tier => (
              <option key={tier} value={tier}>{tier}</option>
            ))}
          </select>
          
          <input
            type="number"
            placeholder="Max Premium ($)"
            value={filters.maxPremium}
            onChange={(e) => setFilters(prev => ({ ...prev, maxPremium: e.target.value }))}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Policy Selection */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-lg font-semibold mb-4">
          Select Policies to Compare (Choose up to 3)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map(policy => {
            const claimProb = calculateClaimProbability(policy.memberAge, policy.riskScore, policy.policyType);
            const isSelected = selectedPolicies.includes(policy.id);
            
            return (
              <div
                key={policy.id}
                onClick={() => handlePolicySelect(policy.id)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{policy.policyType}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    policy.policyTier === 'Basic' ? 'bg-gray-100 text-gray-800' :
                    policy.policyTier === 'Standard' ? 'bg-blue-100 text-blue-800' :
                    policy.policyTier === 'Premium' ? 'bg-purple-100 text-purple-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {policy.policyTier}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>Age: {policy.memberAge} | {policy.state}</p>
                  <p className="font-medium text-green-600">${policy.annualPremium}/year</p>
                  <p>Coverage: ${policy.coverageAmount.toLocaleString()}</p>
                  <p>Claim Risk: <span className={`font-medium ${
                    claimProb === 'Low' ? 'text-green-600' :
                    claimProb === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                  }`}>{claimProb}</span></p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      {selectedPolicyData.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-lg overflow-x-auto">
          <h3 className="text-lg font-semibold mb-4">Policy Comparison</h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium text-gray-900">Feature</th>
                {selectedPolicyData.map((policy, index) => (
                  <th key={policy?.id} className="text-left p-3 font-medium text-gray-900">
                    Policy {index + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">Policy Type</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">{policy?.policyType}</td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">Tier</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      policy?.policyTier === 'Basic' ? 'bg-gray-100 text-gray-800' :
                      policy?.policyTier === 'Standard' ? 'bg-blue-100 text-blue-800' :
                      policy?.policyTier === 'Premium' ? 'bg-purple-100 text-purple-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {policy?.policyTier}
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-b bg-green-50">
                <td className="p-3 font-medium text-gray-700 flex items-center">
                  <DollarSign className="w-4 h-4 mr-1" />
                  Annual Premium
                </td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3 font-semibold text-green-600">
                    ${policy?.annualPremium}
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700 flex items-center">
                  <Shield className="w-4 h-4 mr-1" />
                  Coverage Amount
                </td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3 font-semibold">
                    ${policy?.coverageAmount.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">Member Age</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">{policy?.memberAge}</td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">State</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">{policy?.state}</td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">Family Size</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">{policy?.familySize}</td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">Risk Score</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">
                    <div className="flex items-center">
                      {policy?.riskScore}/10
                      {policy?.riskScore <= 3 ? (
                        <TrendingDown className="w-4 h-4 ml-1 text-green-600" />
                      ) : (
                        <TrendingUp className="w-4 h-4 ml-1 text-red-600" />
                      )}
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-gray-700">Claim Probability</td>
                {selectedPolicyData.map(policy => {
                  const prob = calculateClaimProbability(policy?.memberAge || 0, policy?.riskScore || 0, policy?.policyType || '');
                  return (
                    <td key={policy?.id} className="p-3">
                      <span className={`font-medium ${
                        prob === 'Low' ? 'text-green-600' :
                        prob === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {prob}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-3 font-medium text-gray-700">Recent Claims</td>
                {selectedPolicyData.map(policy => (
                  <td key={policy?.id} className="p-3">
                    {policy?.claimHistory.length || 0} claims
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {selectedPolicyData.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Select up to 3 policies to compare them side by side
        </div>
      )}
    </div>
  );
};

export default PolicyComparison;