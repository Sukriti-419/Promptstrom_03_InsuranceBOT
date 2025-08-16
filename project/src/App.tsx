import React, { useState } from 'react';
import { Shield, MessageCircle, BarChart3, Calculator, TrendingDown, UserCheck, Menu, X } from 'lucide-react';
import Chatbot from './components/Chatbot';
import PolicyComparison from './components/PolicyComparison';
import ScenarioSimulator from './components/ScenarioSimulator';
import ClaimInsights from './components/ClaimInsights';
import PremiumProjection from './components/PremiumProjection';
import PersonalizedCheck from './components/PersonalizedCheck';

type TabType = 'chatbot' | 'comparison' | 'simulator' | 'insights' | 'projection' | 'check';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('chatbot');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { id: 'chatbot' as TabType, name: 'Insurance Advisor', icon: MessageCircle },
    { id: 'comparison' as TabType, name: 'Policy Comparison', icon: BarChart3 },
    { id: 'simulator' as TabType, name: 'Scenario Simulator', icon: Calculator },
    { id: 'insights' as TabType, name: 'Claim Insights', icon: TrendingDown },
    { id: 'projection' as TabType, name: 'Premium Impact', icon: TrendingDown },
    { id: 'check' as TabType, name: 'Personal Check', icon: UserCheck },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'chatbot':
        return <Chatbot />;
      case 'comparison':
        return <PolicyComparison />;
      case 'simulator':
        return <ScenarioSimulator />;
      case 'insights':
        return <ClaimInsights />;
      case 'projection':
        return <PremiumProjection />;
      case 'check':
        return <PersonalizedCheck />;
      default:
        return <Chatbot />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-700" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">SuperInsure Advisor</h1>
                <p className="text-xs text-gray-600">Australian Superannuation Insurance</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="inline h-4 w-4 mr-2" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <nav className="grid grid-cols-2 gap-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 mx-auto mb-1" />
                      <div className="text-xs">{tab.name}</div>
                    </button>
                  );
                })}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActiveTab()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="text-sm">
              SuperInsure Advisor - Tailored for Australian Superannuation Members
            </p>
            <p className="text-xs mt-2">
              Helping you make informed insurance decisions within your super fund
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;