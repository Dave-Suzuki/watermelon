import React, { useState, useEffect } from 'react';
import { AssessmentWorkflow } from './components/assessment/AssessmentWorkflow';
import { EducationalGuide } from './components/educational/EducationalGuide';
import { CameraWorkflow } from './components/camera/CameraWorkflow';
import { SoundWorkflow } from './components/sound/SoundWorkflow';
import { WeightWorkflow } from './components/weight/WeightWorkflow';
import { ProgressDashboard } from './components/progress/ProgressDashboard';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { HelpSection } from './components/help/HelpSection';
import { ThemeCustomizer } from './components/theme/ThemeCustomizer';
import type { ThemeSettings } from './components/theme/ThemeCustomizer';
import type { WatermelonAssessment, UserPreferences } from './types';
import { storageService } from './services/storage';
import { useAccessibility } from './hooks/useAccessibility';
import './App.css';

type TabId = 'home' | 'assess' | 'learn' | 'camera' | 'sound' | 'weight' | 'progress' | 'settings' | 'help';

interface Tab {
  id: TabId;
  label: string;
  icon: string;
  component: React.ComponentType<any>;
  description: string;
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    enableSoundFeedback: true,
    preferredUnits: 'metric',
    cameraQuality: 'high',
    autoSaveAssessments: true,
    theme: {
      colorScheme: 'light',
      accentColor: 'green',
      fontSize: 'medium',
      reducedMotion: false,
      highContrast: false
    }
  });
  const [isFirstTime, setIsFirstTime] = useState(true);

  const { announce } = useAccessibility();

  useEffect(() => {
    loadUserPreferences();
    checkFirstTimeUser();
  }, []);

  const loadUserPreferences = async () => {
    try {
      const prefs = await storageService.getPreferences();
      if (prefs) {
        setUserPreferences(prefs);
      }
    } catch (error) {
      console.error('Failed to load user preferences:', error);
    }
  };

  const checkFirstTimeUser = async () => {
    try {
      // For now, we'll use localStorage for simple flags
      const hasVisited = localStorage.getItem('hasVisited');
      if (!hasVisited) {
        setIsFirstTime(true);
        setShowOnboarding(true);
        localStorage.setItem('hasVisited', 'true');
      } else {
        setIsFirstTime(false);
      }
    } catch (error) {
      console.error('Failed to check first time user:', error);
    }
  };

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
      announce(`Switched to ${tab.label} tab`);
    }
  };

  const handleAssessmentComplete = async (assessment: WatermelonAssessment) => {
    if (userPreferences.autoSaveAssessments) {
      try {
        await storageService.saveAssessment(assessment);
        announce('Assessment saved successfully');
      } catch (error) {
        console.error('Failed to save assessment:', error);
      }
    }
    setActiveTab('progress');
  };

  const updateUserPreferences = async (newPrefs: Partial<UserPreferences>) => {
    const updatedPrefs = { ...userPreferences, ...newPrefs };
    setUserPreferences(updatedPrefs);
    try {
      await storageService.savePreferences(updatedPrefs);
    } catch (error) {
      console.error('Failed to save user preferences:', error);
    }
  };

  const HomeComponent = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">🍉 Watermelon Picker</h1>
        <p className="text-xl text-gray-600 mb-6">
          Find the sweetest watermelons with confidence using AI-powered assessment tools
        </p>
        {isFirstTime && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800">
              Welcome! Start with the <strong>Learn</strong> tab to understand watermelon selection, 
              then try the <strong>Assessment</strong> tool to evaluate watermelons.
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <QuickActionCard
          title="Full Assessment"
          description="Complete evaluation using all methods"
          icon="🔍"
          onClick={() => handleTabChange('assess')}
          primary
        />
        <QuickActionCard
          title="Visual Check"
          description="Camera-based appearance analysis"
          icon="📷"
          onClick={() => handleTabChange('camera')}
        />
        <QuickActionCard
          title="Sound Test"
          description="Audio analysis for ripeness"
          icon="🔊"
          onClick={() => handleTabChange('sound')}
        />
        <QuickActionCard
          title="Weight Check"
          description="Compare relative weight"
          icon="⚖️"
          onClick={() => handleTabChange('weight')}
        />
        <QuickActionCard
          title="Learn Guide"
          description="Tips and techniques"
          icon="📚"
          onClick={() => handleTabChange('learn')}
        />
        <QuickActionCard
          title="Your Progress"
          description="View assessment history"
          icon="📊"
          onClick={() => handleTabChange('progress')}
        />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">👀</span>
            </div>
            <h3 className="font-medium text-gray-900 mb-2">Look</h3>
            <p className="text-sm text-gray-600">Check the field spot, stem, and surface patterns</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">👂</span>
            </div>
            <h3 className="font-medium text-gray-900 mb-2">Listen</h3>
            <p className="text-sm text-gray-600">Tap and listen for the deep, hollow sound</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">🤲</span>
            </div>
            <h3 className="font-medium text-gray-900 mb-2">Feel</h3>
            <p className="text-sm text-gray-600">Compare weight and check for firmness</p>
          </div>
        </div>
      </div>
    </div>
  );

  const SettingsComponent = () => {
    const [activeSettingsTab, setActiveSettingsTab] = useState<'general' | 'theme'>('general');

    const handleThemeSettingsChange = (themeSettings: ThemeSettings) => {
      updateUserPreferences({ theme: themeSettings });
    };

    return (
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
        
        {/* Settings Tabs */}
        <div className="flex space-x-1 mb-6">
          <button
            onClick={() => setActiveSettingsTab('general')}
            className={`
              px-4 py-2 text-sm font-medium rounded-lg transition-colors
              ${activeSettingsTab === 'general'
                ? 'bg-green-100 text-green-800'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }
            `}
          >
            General
          </button>
          <button
            onClick={() => setActiveSettingsTab('theme')}
            className={`
              px-4 py-2 text-sm font-medium rounded-lg transition-colors
              ${activeSettingsTab === 'theme'
                ? 'bg-green-100 text-green-800'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }
            `}
          >
            Theme & Appearance
          </button>
        </div>

        {activeSettingsTab === 'general' ? (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Assessment Preferences</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-900">Auto-save assessments</label>
                    <p className="text-sm text-gray-600">Automatically save completed assessments</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={userPreferences.autoSaveAssessments}
                    onChange={(e) => updateUserPreferences({ autoSaveAssessments: e.target.checked })}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-900">Sound feedback</label>
                    <p className="text-sm text-gray-600">Enable audio feedback during assessments</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={userPreferences.enableSoundFeedback}
                    onChange={(e) => updateUserPreferences({ enableSoundFeedback: e.target.checked })}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Display Preferences</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">Units</label>
                  <select
                    value={userPreferences.preferredUnits}
                    onChange={(e) => updateUserPreferences({ preferredUnits: e.target.value as 'metric' | 'imperial' })}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="metric">Metric (kg, cm)</option>
                    <option value="imperial">Imperial (lbs, inches)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">Camera Quality</label>
                  <select
                    value={userPreferences.cameraQuality}
                    onChange={(e) => updateUserPreferences({ cameraQuality: e.target.value as 'high' | 'medium' | 'low' })}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="high">High Quality</option>
                    <option value="medium">Medium Quality</option>
                    <option value="low">Low Quality (faster)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Help & Support</h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => setShowOnboarding(true)}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
                >
                  Show onboarding tutorial
                </button>
                <button
                  onClick={() => handleTabChange('learn')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
                >
                  View learning guide
                </button>
                <button
                  onClick={() => handleTabChange('help')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
                >
                  Help & FAQ
                </button>
              </div>
            </div>
          </div>
        ) : (
          <ThemeCustomizer
            settings={userPreferences.theme || {
              colorScheme: 'light',
              accentColor: 'green',
              fontSize: 'medium',
              reducedMotion: false,
              highContrast: false
            }}
            onSettingsChange={handleThemeSettingsChange}
          />
        )}
      </div>
    );
  };

  const tabs: Tab[] = [
    { id: 'home', label: 'Home', icon: '🏠', component: HomeComponent, description: 'Main dashboard' },
    { id: 'assess', label: 'Assess', icon: '🔍', component: AssessmentWorkflow, description: 'Full watermelon assessment' },
    { id: 'camera', label: 'Camera', icon: '📷', component: CameraWorkflow, description: 'Visual analysis' },
    { id: 'sound', label: 'Sound', icon: '🔊', component: SoundWorkflow, description: 'Audio analysis' },
    { id: 'weight', label: 'Weight', icon: '⚖️', component: WeightWorkflow, description: 'Weight comparison' },
    { id: 'learn', label: 'Learn', icon: '📚', component: EducationalGuide, description: 'Learning guide' },
    { id: 'progress', label: 'Progress', icon: '📊', component: ProgressDashboard, description: 'Assessment history' },
    { id: 'help', label: 'Help', icon: '❓', component: HelpSection, description: 'Help and FAQ' },
    { id: 'settings', label: 'Settings', icon: '⚙️', component: SettingsComponent, description: 'App settings' }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || HomeComponent;

  return (
    <div className="min-h-screen bg-gray-50">
      <OfflineIndicator />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">🍉 Watermelon Picker</h1>
            </div>
            <div className="text-sm text-gray-600">
              AI-powered watermelon selection
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  flex items-center space-x-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap
                  ${activeTab === tab.id
                    ? 'text-green-600 border-b-2 border-green-600 bg-green-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }
                `}
                aria-label={tab.description}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6">
        <ActiveComponent 
          onComplete={handleAssessmentComplete}
          userPreferences={userPreferences}
        />
      </main>

      {/* Onboarding Modal */}
      {showOnboarding && (
        <OnboardingModal onClose={() => setShowOnboarding(false)} />
      )}
    </div>
  );
}

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
  primary?: boolean;
}

const QuickActionCard: React.FC<QuickActionCardProps> = ({ 
  title, 
  description, 
  icon, 
  onClick, 
  primary = false 
}) => (
  <button
    onClick={onClick}
    className={`
      p-6 rounded-lg border text-left transition-all duration-200 hover:shadow-md card-hover scale-in
      ${primary 
        ? 'bg-green-50 border-green-200 hover:bg-green-100' 
        : 'bg-white border-gray-200 hover:bg-gray-50'
      }
    `}
  >
    <div className="text-3xl mb-3">{icon}</div>
    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm text-gray-600">{description}</p>
  </button>
);

interface OnboardingModalProps {
  onClose: () => void;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({ onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
      <div className="text-center mb-6">
        <div className="text-4xl mb-4">🍉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Watermelon Picker!</h2>
        <p className="text-gray-600">
          Your AI-powered assistant for finding the perfect watermelon
        </p>
      </div>
      
      <div className="space-y-4 mb-6">
        <div className="flex items-start space-x-3">
          <div className="text-xl">📚</div>
          <div>
            <h3 className="font-medium text-gray-900">Start with Learning</h3>
            <p className="text-sm text-gray-600">Understand the basics of watermelon selection</p>
          </div>
        </div>
        <div className="flex items-start space-x-3">
          <div className="text-xl">🔍</div>
          <div>
            <h3 className="font-medium text-gray-900">Use Assessment Tools</h3>
            <p className="text-sm text-gray-600">Try visual, sound, and weight analysis</p>
          </div>
        </div>
        <div className="flex items-start space-x-3">
          <div className="text-xl">📊</div>
          <div>
            <h3 className="font-medium text-gray-900">Track Your Progress</h3>
            <p className="text-sm text-gray-600">See your assessment history and accuracy</p>
          </div>
        </div>
      </div>
      
      <button
        onClick={onClose}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
      >
        Get Started
      </button>
    </div>
  </div>
);

export default App;
