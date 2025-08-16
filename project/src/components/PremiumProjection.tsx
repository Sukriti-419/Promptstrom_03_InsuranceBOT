import React, { useState } from 'react';
import { TrendingDown, Calculator, DollarSign, AlertCircle, PiggyBank } from 'lucide-react';

interface ProjectionData {
  year: number;
  cumulativePremiums: number;
  opportunityCost: number;
  netImpact: number;
}

const PremiumProjection: React.FC = () => {
  const [annualPremium, setAnnualPremium] = useState(1200);
  const [paymentFrequency, setPaymentFrequency] = useState('Monthly');
  const [superBalance, setSuperBalance] = useState(100000);
  const [expectedReturn, setExpectedReturn] = useState(7); // 7% annual return
  const [premiumIncrease, setPremiumIncrease] = useState(3); // 3% annual increase

  const calculateProjections = (): ProjectionData[] => {
    const projections: ProjectionData[] = [];
    let currentPremium = annualPremium;
    let cumulativePremiums = 0;
    
    for (let year = 1; year <= 30; year++) {
      cumulativePremiums += currentPremium;
      
      // Calculate opportunity cost (what the premiums could have earned if invested)
      const opportunityCost = calculateOpportunityCost(annualPremium, year, expectedReturn / 100, premiumIncrease / 100);
      
      // Net impact on super balance
      const netImpact = cumulativePremiums + opportunityCost;
      
      projections.push({
        year,
        cumulativePremiums,
        opportunityCost,
        netImpact
      });
      
      // Increase premium for next year
      currentPremium *= (1 + premiumIncrease / 100);
    }
    
    return projections;
  };

  const calculateOpportunityCost = (premium: number, years: number, returnRate: number, increaseRate: number): number => {
    let totalOpportunityCost = 0;
    let currentPremium = premium;
    
    for (let year = 0; year < years; year++) {
      // Future value of this year's premium if invested
      const yearsToGrow = years - year;
      const futureValue = currentPremium * Math.pow(1 + returnRate, yearsToGrow);
      totalOpportunityCost += futureValue - currentPremium;
      currentPremium *= (1 + increaseRate);
    }
    
    return totalOpportunityCost;
  };

  const projections = calculateProjections();
  const projection10 = projections[9]; // 10 years
  const projection20 = projections[19]; // 20 years
  const projection30 = projections[29]; // 30 years

  const getFrequencyMultiplier = () => {
    switch (paymentFrequency) {
      case 'Monthly': return 1.05; // Monthly payments typically cost 5% more
      case 'Quarterly': return 1.02; // Quarterly payments cost 2% more
      case 'Annually': return 1.0; // Annual is baseline
      default: return 1.0;
    }
  };

  const effectiveAnnualPremium = annualPremium * getFrequencyMultiplier();

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Premium Erosion Projection</h2>
        <p className="mt-2 text-gray-600">
          See how insurance premiums impact your Australian superannuation retirement savings
        </p>
      </div>

      {/* Input Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-6 flex items-center">
            <Calculator className="mr-2" />
            Premium Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Annual Premium ($)
              </label>
              <input
                type="number"
                value={annualPremium}
                onChange={(e) => setAnnualPremium(parseInt(e.target.value) || 0)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                min="0"
                step="100"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Frequency
              </label>
              <select
                value={paymentFrequency}
                onChange={(e) => setPaymentFrequency(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annually">Annually</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {paymentFrequency} payments cost {((getFrequencyMultiplier() - 1) * 100).toFixed(1)}% more
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Super Balance ($)
              </label>
              <input
                type="number"
                value={superBalance}
                onChange={(e) => setSuperBalance(parseInt(e.target.value) || 0)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                min="0"
                step="1000"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Super Return (% p.a.)
              </label>
              <input
                type="number"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(parseFloat(e.target.value) || 0)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                min="0"
                max="15"
                step="0.5"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Premium Increase (% p.a.)
              </label>
              <input
                type="number"
                value={premiumIncrease}
                onChange={(e) => setPremiumIncrease(parseFloat(e.target.value) || 0)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                min="0"
                max="10"
                step="0.5"
              />
            </div>
          </div>
        </div>

        {/* Key Projections */}
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold flex items-center mb-4">
              <TrendingDown className="mr-2" />
              10-Year Impact
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-red-100 text-sm">Total Premiums</p>
                <p className="text-2xl font-bold">${projection10.cumulativePremiums.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-red-100 text-sm">Opportunity Cost</p>
                <p className="text-2xl font-bold">${projection10.opportunityCost.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-red-800 bg-opacity-50 rounded">
              <p className="text-sm">Total Impact: ${projection10.netImpact.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold flex items-center mb-4">
              <AlertCircle className="mr-2" />
              20-Year Impact
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-orange-100 text-sm">Total Premiums</p>
                <p className="text-2xl font-bold">${projection20.cumulativePremiums.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-orange-100 text-sm">Opportunity Cost</p>
                <p className="text-2xl font-bold">${projection20.opportunityCost.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-orange-800 bg-opacity-50 rounded">
              <p className="text-sm">Total Impact: ${projection20.netImpact.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold flex items-center mb-4">
              <PiggyBank className="mr-2" />
              30-Year Impact
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-purple-100 text-sm">Total Premiums</p>
                <p className="text-2xl font-bold">${projection30.cumulativePremiums.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-purple-100 text-sm">Opportunity Cost</p>
                <p className="text-2xl font-bold">${projection30.opportunityCost.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-purple-800 bg-opacity-50 rounded">
              <p className="text-sm">Total Impact: ${projection30.netImpact.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Projections Table */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold mb-6">Detailed Year-by-Year Projection</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left p-3 font-medium text-gray-900">Year</th>
                <th className="text-left p-3 font-medium text-gray-900">Annual Premium</th>
                <th className="text-left p-3 font-medium text-gray-900">Cumulative Premiums</th>
                <th className="text-left p-3 font-medium text-gray-900">Opportunity Cost</th>
                <th className="text-left p-3 font-medium text-gray-900">Total Impact</th>
              </tr>
            </thead>
            <tbody>
              {projections.filter((_, index) => index % 5 === 4 || index === 9 || index === 19 || index === 29).map(projection => {
                const currentYearPremium = effectiveAnnualPremium * Math.pow(1 + premiumIncrease / 100, projection.year - 1);
                return (
                  <tr key={projection.year} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{projection.year}</td>
                    <td className="p-3">${currentYearPremium.toLocaleString()}</td>
                    <td className="p-3 text-red-600 font-medium">
                      ${projection.cumulativePremiums.toLocaleString()}
                    </td>
                    <td className="p-3 text-orange-600 font-medium">
                      ${projection.opportunityCost.toLocaleString()}
                    </td>
                    <td className="p-3 text-purple-600 font-bold">
                      ${projection.netImpact.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analysis and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-800 mb-4">Impact Analysis</h3>
          <div className="space-y-3 text-sm text-blue-700">
            <p>
              <strong>Retirement Impact:</strong> Over 30 years, insurance premiums will reduce your 
              retirement savings by ${projection30.netImpact.toLocaleString()}.
            </p>
            <p>
              <strong>Opportunity Cost:</strong> The foregone investment returns amount to 
              ${projection30.opportunityCost.toLocaleString()}, representing {((projection30.opportunityCost / projection30.cumulativePremiums) * 100).toFixed(1)}% 
              of total premiums paid.
            </p>
            <p>
              <strong>Annual Impact:</strong> By year 30, annual premiums will be 
              ${(effectiveAnnualPremium * Math.pow(1 + premiumIncrease / 100, 29)).toLocaleString()}, 
              representing {(((effectiveAnnualPremium * Math.pow(1 + premiumIncrease / 100, 29)) / superBalance) * 100).toFixed(1)}% 
              of your current super balance.
            </p>
          </div>
        </div>

        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-4">Optimization Strategies</h3>
          <ul className="space-y-2 text-sm text-green-700">
            <li>• <strong>Payment Frequency:</strong> Switch to annual payments to save {((getFrequencyMultiplier() - 1) * annualPremium).toLocaleString()}/year</li>
            <li>• <strong>Coverage Review:</strong> Regularly review coverage needs as life circumstances change</li>
            <li>• <strong>Premium vs Coverage:</strong> Ensure premium increases align with coverage value</li>
            <li>• <strong>Alternative Strategies:</strong> Consider self-insurance for portions of coverage if financially viable</li>
            <li>• <strong>Tax Benefits:</strong> Maximize tax deductions available for superannuation insurance premiums</li>
            <li>• <strong>Regular Reviews:</strong> Annual policy reviews can identify cost optimization opportunities</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PremiumProjection;