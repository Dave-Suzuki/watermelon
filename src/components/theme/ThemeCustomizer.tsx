import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../../hooks/useAccessibility';

export interface ThemeSettings {
  colorScheme: 'light' | 'dark' | 'auto';
  accentColor: 'green' | 'blue' | 'purple' | 'orange';
  fontSize: 'small' | 'medium' | 'large';
  reducedMotion: boolean;
  highContrast: boolean;
}

interface ThemeCustomizerProps {
  settings: ThemeSettings;
  onSettingsChange: (settings: ThemeSettings) => void;
}

const colorSchemes = [
  { id: 'light', label: 'Light', icon: '☀️' },
  { id: 'dark', label: 'Dark', icon: '🌙' },
  { id: 'auto', label: 'Auto', icon: '🔄' }
];

const accentColors = [
  { id: 'green', label: 'Green', color: 'bg-green-500', textColor: 'text-green-600' },
  { id: 'blue', label: 'Blue', color: 'bg-blue-500', textColor: 'text-blue-600' },
  { id: 'purple', label: 'Purple', color: 'bg-purple-500', textColor: 'text-purple-600' },
  { id: 'orange', label: 'Orange', color: 'bg-orange-500', textColor: 'text-orange-600' }
];

const fontSizes = [
  { id: 'small', label: 'Small', preview: 'text-sm' },
  { id: 'medium', label: 'Medium', preview: 'text-base' },
  { id: 'large', label: 'Large', preview: 'text-lg' }
];

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ 
  settings, 
  onSettingsChange 
}) => {
  const { announce } = useAccessibility();
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    // Apply theme settings to document
    applyThemeSettings(settings);
  }, [settings]);

  const applyThemeSettings = (themeSettings: ThemeSettings) => {
    const root = document.documentElement;
    
    // Apply color scheme
    if (themeSettings.colorScheme === 'dark') {
      root.classList.add('dark');
    } else if (themeSettings.colorScheme === 'light') {
      root.classList.remove('dark');
    } else {
      // Auto mode - use system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }

    // Apply font size
    root.classList.remove('text-small', 'text-medium', 'text-large');
    root.classList.add(`text-${themeSettings.fontSize}`);

    // Apply reduced motion
    if (themeSettings.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    // Apply high contrast
    if (themeSettings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Apply accent color
    root.style.setProperty('--accent-color', getAccentColorValue(themeSettings.accentColor));
  };

  const getAccentColorValue = (color: string): string => {
    const colorMap = {
      green: '#10b981',
      blue: '#3b82f6',
      purple: '#8b5cf6',
      orange: '#f97316'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.green;
  };

  const updateSetting = <K extends keyof ThemeSettings>(
    key: K, 
    value: ThemeSettings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    onSettingsChange(newSettings);
    announce(`${key} changed to ${value}`);
  };

  const resetToDefaults = () => {
    const defaultSettings: ThemeSettings = {
      colorScheme: 'light',
      accentColor: 'green',
      fontSize: 'medium',
      reducedMotion: false,
      highContrast: false
    };
    onSettingsChange(defaultSettings);
    announce('Theme settings reset to defaults');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Theme & Appearance</h2>
        <p className="text-gray-600">
          Customize the app's appearance to match your preferences and accessibility needs.
        </p>
      </div>

      <div className="space-y-8">
        {/* Color Scheme */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Color Scheme</h3>
          <div className="grid grid-cols-3 gap-3">
            {colorSchemes.map((scheme) => (
              <button
                key={scheme.id}
                onClick={() => updateSetting('colorScheme', scheme.id as ThemeSettings['colorScheme'])}
                className={`
                  flex flex-col items-center p-4 rounded-lg border-2 transition-all
                  ${settings.colorScheme === scheme.id
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <span className="text-2xl mb-2">{scheme.icon}</span>
                <span className="text-sm font-medium">{scheme.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Accent Color</h3>
          <div className="grid grid-cols-4 gap-3">
            {accentColors.map((color) => (
              <button
                key={color.id}
                onClick={() => updateSetting('accentColor', color.id as ThemeSettings['accentColor'])}
                className={`
                  flex flex-col items-center p-4 rounded-lg border-2 transition-all
                  ${settings.accentColor === color.id
                    ? 'border-gray-400 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className={`w-6 h-6 rounded-full ${color.color} mb-2`}></div>
                <span className="text-sm font-medium">{color.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Font Size</h3>
          <div className="grid grid-cols-3 gap-3">
            {fontSizes.map((size) => (
              <button
                key={size.id}
                onClick={() => updateSetting('fontSize', size.id as ThemeSettings['fontSize'])}
                className={`
                  flex flex-col items-center p-4 rounded-lg border-2 transition-all
                  ${settings.fontSize === size.id
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <span className={`${size.preview} font-medium mb-2`}>Aa</span>
                <span className="text-sm font-medium">{size.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Accessibility Options */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Accessibility</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="reduced-motion" className="text-sm font-medium text-gray-900">Reduced Motion</label>
                <p id="reduced-motion-desc" className="text-sm text-gray-600">Minimize animations and transitions</p>
              </div>
              <input
                id="reduced-motion"
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSetting('reducedMotion', e.target.checked)}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                aria-describedby="reduced-motion-desc"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="high-contrast" className="text-sm font-medium text-gray-900">High Contrast</label>
                <p id="high-contrast-desc" className="text-sm text-gray-600">Increase contrast for better visibility</p>
              </div>
              <input
                id="high-contrast"
                type="checkbox"
                checked={settings.highContrast}
                onChange={(e) => updateSetting('highContrast', e.target.checked)}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                aria-describedby="high-contrast-desc"
              />
            </div>
          </div>
        </div>

        {/* Preview Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">🍉</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Sample Assessment</h4>
                <p className="text-sm text-gray-600">This is how content will appear</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="px-3 py-1 bg-green-600 text-white rounded text-sm">
                Primary Button
              </button>
              <button className="px-3 py-1 border border-gray-300 text-gray-700 rounded text-sm">
                Secondary Button
              </button>
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <div className="flex justify-center">
          <button
            onClick={resetToDefaults}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
};