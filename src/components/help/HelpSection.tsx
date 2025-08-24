import React, { useState } from 'react';
import { useAccessibility } from '../../hooks/useAccessibility';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'getting-started' | 'assessment' | 'technical' | 'troubleshooting';
}

const faqData: FAQItem[] = [
  {
    id: '1',
    question: 'How do I start my first watermelon assessment?',
    answer: 'Begin by visiting the Learn tab to understand the basics, then use the Assess tab for a complete evaluation or try individual tools like Camera, Sound, or Weight analysis.',
    category: 'getting-started'
  },
  {
    id: '2',
    question: 'What makes a good watermelon?',
    answer: 'Look for a creamy yellow field spot, dry stem, deep hollow sound when tapped, and heavy weight for its size. The surface should be uniform with a dull finish.',
    category: 'getting-started'
  },
  {
    id: '3',
    question: 'How accurate are the AI assessments?',
    answer: 'Our AI tools provide guidance based on proven selection criteria. Accuracy improves with practice and by providing taste feedback after purchase.',
    category: 'assessment'
  },
  {
    id: '4',
    question: 'Can I use this app without camera or microphone access?',
    answer: 'Yes! Each tool has fallback modes. You can use manual comparison tools and educational guides even without hardware access.',
    category: 'technical'
  },
  {
    id: '5',
    question: 'Why is my camera not working?',
    answer: 'Ensure you\'ve granted camera permissions in your browser settings. Try refreshing the page or using a different browser if issues persist.',
    category: 'troubleshooting'
  },
  {
    id: '6',
    question: 'How do I save my assessment results?',
    answer: 'Enable "Auto-save assessments" in Settings, or manually save results after each assessment. Data is stored locally on your device.',
    category: 'assessment'
  },
  {
    id: '7',
    question: 'What does the sound analysis detect?',
    answer: 'The sound analysis listens for the deep, hollow "thump" that indicates ripeness. Ripe watermelons produce lower frequency sounds when tapped.',
    category: 'assessment'
  },
  {
    id: '8',
    question: 'Can I use this app offline?',
    answer: 'Yes! The app works offline after initial loading. Your assessments and progress are saved locally and will sync when you\'re back online.',
    category: 'technical'
  }
];

const categories = [
  { id: 'all', label: 'All Topics', icon: '📋' },
  { id: 'getting-started', label: 'Getting Started', icon: '🚀' },
  { id: 'assessment', label: 'Assessment', icon: '🔍' },
  { id: 'technical', label: 'Technical', icon: '⚙️' },
  { id: 'troubleshooting', label: 'Troubleshooting', icon: '🔧' }
];

export const HelpSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const { announce } = useAccessibility();

  const filteredFAQs = faqData.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
      announce('FAQ item collapsed');
    } else {
      newExpanded.add(itemId);
      announce('FAQ item expanded');
    }
    setExpandedItems(newExpanded);
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const category = categories.find(c => c.id === categoryId);
    announce(`Switched to ${category?.label} category`);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Help & FAQ</h1>
        <p className="text-lg text-gray-600">
          Find answers to common questions and get help using Watermelon Picker
        </p>
      </div>

      {/* Quick Help Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="text-3xl mb-3">🎯</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Start</h3>
          <p className="text-sm text-gray-600 mb-4">
            New to watermelon picking? Start with our learning guide.
          </p>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View Learning Guide →
          </button>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="text-3xl mb-3">🔍</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Assessment Help</h3>
          <p className="text-sm text-gray-600 mb-4">
            Learn how to use our AI-powered assessment tools effectively.
          </p>
          <button className="text-green-600 hover:text-green-800 text-sm font-medium">
            Assessment Tips →
          </button>
        </div>
        
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <div className="text-3xl mb-3">⚙️</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Technical Support</h3>
          <p className="text-sm text-gray-600 mb-4">
            Having issues with camera, microphone, or other features?
          </p>
          <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
            Troubleshooting →
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search help topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">🔍</span>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => handleCategoryChange(category.id)}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-colors
              ${selectedCategory === category.id
                ? 'bg-green-100 text-green-800 border border-green-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* FAQ Items */}
      <div className="space-y-4">
        {filteredFAQs.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">🤔</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-600">Try adjusting your search or category filter.</p>
          </div>
        ) : (
          filteredFAQs.map((item) => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <button
                onClick={() => toggleExpanded(item.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                aria-expanded={expandedItems.has(item.id)}
              >
                <h3 className="text-lg font-medium text-gray-900 pr-4">{item.question}</h3>
                <span className={`
                  text-gray-400 transition-transform duration-200
                  ${expandedItems.has(item.id) ? 'rotate-180' : ''}
                `}>
                  ▼
                </span>
              </button>
              
              {expandedItems.has(item.id) && (
                <div className="px-6 pb-4">
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Contact Section */}
      <div className="mt-12 bg-gray-50 rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Still need help?</h3>
        <p className="text-gray-600 mb-4">
          Can't find what you're looking for? Check out our learning guide or try the onboarding tutorial again.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            View Learning Guide
          </button>
          <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Restart Tutorial
          </button>
        </div>
      </div>
    </div>
  );
};