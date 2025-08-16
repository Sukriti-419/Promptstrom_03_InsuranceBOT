import React, { useState } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, Clock, BarChart3 } from 'lucide-react';
import { mockInsuranceData, calculateClaimProbability } from '../data/mockData';

const ClaimInsights: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('12'); // months

  // Calculate claim statistics
  const totalPolicies = mockInsuranceData.length;
  const policiesWithClaims = mockInsuranceData.filter(p => p.claimHistory.length > 0).length;
  const totalClaims = mockInsuranceData.reduce((sum, p) => sum + p.claimHistory.length, 0);
  const approvedClaims = mockInsuranceData.reduce((sum, p) => 
    sum + p.claimHistory.filter(c => c.claimStatus === 'Approved').length, 0
  );
  const totalClaimAmount = mockInsuranceData.reduce((sum, p) => 
    sum + p.claimHistory.reduce((claimSum, c) => 
      c.claimStatus === 'Approved' ? claimSum + c.claimAmount : claimSum, 0
    ), 0
  );

  const claimRate = ((policiesWithClaims / totalPolicies) * 100);
  const approvalRate = totalClaims > 0 ? ((approvedClaims / totalClaims) * 100) : 0;
  const averageClaimAmount = approvedClaims > 0 ? (totalClaimAmount / approvedClaims) : 0;

  // Group data by policy type for analysis
  const policyTypeAnalysis = ['Life', 'TPD', 'Income Protection', 'Health'].map(type => {
    const policies = mockInsuranceData.filter(p => p.policyType === type);
    const withClaims = policies.filter(p => p.claimHistory.length > 0).length;
    const totalTypeClaims = policies.reduce((sum, p) => sum + p.claimHistory.length, 0);
    const approvedTypeClaims = policies.reduce((sum, p) => 
      sum + p.claimHistory.filter(c => c.claimStatus === 'Approved').length, 0
    );

    return {
      type,
      totalPolicies: policies.length,
      claimRate: policies.length > 0 ? (withClaims / policies.length) * 100 : 0,
      approvalRate: totalTypeClaims > 0 ? (approvedTypeClaims / totalTypeClaims) * 100 : 0,
      avgRisk: policies.reduce((sum, p) => sum + p.riskScore, 0) / policies.length || 0
    };
  });

  // Age group analysis
  const ageGroups = [
    { name: 'Under 30', min: 0, max: 29 },
    { name: '30-44', min: 30, max: 44 },
    { name: '45-59', min: 45, max: 59 },
    { name: '60+', min: 60, max: 100 }
  ];

  const ageAnalysis = ageGroups.map(group => {
    const policies = mockInsuranceData.filter(p => p.memberAge >= group.min && p.memberAge <= group.max);
    const withClaims = policies.filter(p => p.claimHistory.length > 0).length;
    
    return {
      ...group,
      totalPolicies: policies.length,
      claimRate: policies.length > 0 ? (withClaims / policies.length) * 100 : 0,
      avgPremium: policies.reduce((sum, p) => sum + p.annualPremium, 0) / policies.length || 0
    };
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Claim History Insights</h2>
        <p className="mt-2 text-gray-600">
          Comprehensive analysis of Australian superannuation insurance claims data
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Claim Rate</p>
              <p className="text-2xl font-bold text-blue-600">{claimRate.toFixed(1)}%</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {policiesWithClaims} of {totalPolicies} policies have claims
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approval Rate</p>
              <p className="text-2xl font-bold text-green-600">{approvalRate.toFixed(1)}%</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {approvedClaims} of {totalClaims} claims approved
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Claim Amount</p>
              <p className="text-2xl font-bold text-purple-600">
                ${averageClaimAmount.toLocaleString()}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Average approved claim value
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Payouts</p>
              <p className="text-2xl font-bold text-orange-600">
                ${totalClaimAmount.toLocaleString()}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-orange-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Total paid in claims
          </p>
        </div>
      </div>

      {/* Policy Type Analysis */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold mb-6">Claims by Policy Type</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium text-gray-900">Policy Type</th>
                <th className="text-left p-3 font-medium text-gray-900">Total Policies</th>
                <th className="text-left p-3 font-medium text-gray-900">Claim Rate</th>
                <th className="text-left p-3 font-medium text-gray-900">Approval Rate</th>
                <th className="text-left p-3 font-medium text-gray-900">Risk Level</th>
                <th className="text-left p-3 font-medium text-gray-900">Trend</th>
              </tr>
            </thead>
            <tbody>
              {policyTypeAnalysis.map(analysis => (
                <tr key={analysis.type} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-medium">{analysis.type}</td>
                  <td className="p-3">{analysis.totalPolicies}</td>
                  <td className="p-3">
                    <span className={`font-medium ${
                      analysis.claimRate < 20 ? 'text-green-600' :
                      analysis.claimRate < 40 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {analysis.claimRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`font-medium ${
                      analysis.approvalRate > 80 ? 'text-green-600' :
                      analysis.approvalRate > 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {analysis.approvalRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      analysis.avgRisk < 4 ? 'bg-green-100 text-green-800' :
                      analysis.avgRisk < 7 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {analysis.avgRisk.toFixed(1)}/10
                    </span>
                  </td>
                  <td className="p-3">
                    {analysis.claimRate > 30 ? (
                      <TrendingUp className="w-4 h-4 text-red-500" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-green-500 transform rotate-180" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Age Group Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-6">Claims by Age Group</h3>
          <div className="space-y-4">
            {ageAnalysis.map(group => (
              <div key={group.name} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-medium text-gray-900">{group.name}</h4>
                  <span className="text-sm text-gray-600">{group.totalPolicies} policies</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Claim Rate</p>
                    <p className={`text-lg font-semibold ${
                      group.claimRate < 20 ? 'text-green-600' :
                      group.claimRate < 40 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {group.claimRate.toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Avg Premium</p>
                    <p className="text-lg font-semibold text-blue-600">
                      ${group.avgPremium.toFixed(0)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Future Claim Predictions */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-6">Predictive Analysis</h3>
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">Low Risk Policies</h4>
              <p className="text-sm text-blue-700">
                {mockInsuranceData.filter(p => calculateClaimProbability(p.memberAge, p.riskScore, p.policyType) === 'Low').length} policies
                expected to have minimal future claims
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">Medium Risk Policies</h4>
              <p className="text-sm text-yellow-700">
                {mockInsuranceData.filter(p => calculateClaimProbability(p.memberAge, p.riskScore, p.policyType) === 'Medium').length} policies
                may require closer monitoring
              </p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="font-medium text-red-800 mb-2">High Risk Policies</h4>
              <p className="text-sm text-red-700">
                {mockInsuranceData.filter(p => calculateClaimProbability(p.memberAge, p.riskScore, p.policyType) === 'High').length} policies
                likely to generate claims in next 12 months
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-800 mb-2">Recommendations</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Focus on preventive care for high-risk policies</li>
              <li>• Consider premium adjustments for medium-risk groups</li>
              <li>• Maintain competitive pricing for low-risk members</li>
              <li>• Review policy terms annually for optimal risk management</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimInsights;