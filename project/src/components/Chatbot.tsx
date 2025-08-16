import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader } from 'lucide-react';
import { mockInsuranceData, getRecommendedPolicies, calculateClaimProbability } from '../data/mockData';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  policies?: any[];
}

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "G'day! I'm your SuperInsure advisor. I can help you find the best insurance policies for your super fund. Try asking me something like 'What's the best life insurance for a 35-year-old in NSW?' or 'Show me health policies under $2000'.",
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const processQuery = (query: string): { text: string; policies?: any[] } => {
    const lowerQuery = query.toLowerCase();
    
    // Extract age
    const ageMatch = lowerQuery.match(/(\d+)[-\s]?year[-\s]?old/);
    const age = ageMatch ? parseInt(ageMatch[1]) : null;
    
    // Extract state
    const states = ['nsw', 'vic', 'qld', 'wa', 'sa', 'tas', 'act', 'nt'];
    const stateMatch = states.find(state => lowerQuery.includes(state));
    const state = stateMatch?.toUpperCase();
    
    // Extract policy type
    let policyType = '';
    if (lowerQuery.includes('life')) policyType = 'Life';
    else if (lowerQuery.includes('tpd') || lowerQuery.includes('disability')) policyType = 'TPD';
    else if (lowerQuery.includes('income') || lowerQuery.includes('protection')) policyType = 'Income Protection';
    else if (lowerQuery.includes('health')) policyType = 'Health';
    
    // Extract premium range
    const premiumMatch = lowerQuery.match(/under \$?(\d+)/);
    const maxPremium = premiumMatch ? parseInt(premiumMatch[1]) : null;

    let results = mockInsuranceData;

    // Filter by age (within 5 years)
    if (age) {
      results = results.filter(policy => Math.abs(policy.memberAge - age) <= 5);
    }

    // Filter by state
    if (state) {
      results = results.filter(policy => policy.state === state);
    }

    // Filter by policy type
    if (policyType) {
      results = results.filter(policy => policy.policyType === policyType);
    }

    // Filter by premium
    if (maxPremium) {
      results = results.filter(policy => policy.annualPremium <= maxPremium);
    }

    // Sort by best match (lowest premium for similar profiles)
    results.sort((a, b) => a.annualPremium - b.annualPremium);

    if (results.length === 0) {
      return {
        text: "I couldn't find exact matches for your criteria, but here are some similar options that might work for you. Consider adjusting your requirements or speak with one of our advisors for personalized recommendations.",
        policies: mockInsuranceData.slice(0, 3)
      };
    }

    const topResults = results.slice(0, 3);
    let responseText = `Based on your query, I found ${results.length} matching policies. Here are the top recommendations:\n\n`;
    
    topResults.forEach((policy, index) => {
      const claimProb = calculateClaimProbability(policy.memberAge, policy.riskScore, policy.policyType);
      responseText += `${index + 1}. **${policy.policyType} (${policy.policyTier})** - $${policy.annualPremium}/year
Coverage: $${policy.coverageAmount.toLocaleString()}
State: ${policy.state} | Claim Risk: ${claimProb}
${policy.claimHistory.length > 0 ? `Recent claims: ${policy.claimHistory.length}` : 'No recent claims'}

`;
    });

    responseText += "\nThese recommendations are based on Australian superannuation insurance data. Would you like more details about any of these policies?";

    return { text: responseText, policies: topResults };
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate processing time
    setTimeout(() => {
      const response = processQuery(input);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        sender: 'bot',
        timestamp: new Date(),
        policies: response.policies,
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-blue-700 to-blue-800 text-white p-6">
          <h2 className="text-2xl font-bold flex items-center">
            <Bot className="mr-3" />
            Insurance Advisor Chat
          </h2>
          <p className="mt-2 opacity-90">
            Ask me anything about Australian superannuation insurance policies
          </p>
        </div>

        <div className="h-96 overflow-y-auto p-6 bg-gray-50">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex mb-4 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-xs lg:max-w-md ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-shrink-0 ${message.sender === 'user' ? 'ml-3' : 'mr-3'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.sender === 'user' ? 'bg-blue-600' : 'bg-green-600'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                </div>
                <div
                  className={`px-4 py-2 rounded-xl ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-800 shadow-sm border'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  {message.policies && (
                    <div className="mt-3 space-y-2">
                      {message.policies.map((policy, index) => (
                        <div key={policy.id} className="bg-blue-50 p-3 rounded-lg">
                          <div className="text-xs font-medium text-blue-800">
                            Policy #{index + 1}
                          </div>
                          <div className="text-sm text-blue-700 mt-1">
                            {policy.policyType} | ${policy.annualPremium}/year
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start mb-4">
              <div className="flex">
                <div className="mr-3">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="bg-white text-gray-800 px-4 py-2 rounded-xl shadow-sm border">
                  <Loader className="w-4 h-4 animate-spin" />
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 border-t">
          <div className="flex space-x-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about insurance policies, premiums, coverage, or get personalized recommendations..."
              className="flex-1 resize-none rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={2}
              disabled={isTyping}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;