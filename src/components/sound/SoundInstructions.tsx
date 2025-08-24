import React from 'react';

interface SoundInstructionsProps {
  onStart: () => void;
  isLoading: boolean;
}

export const SoundInstructions: React.FC<SoundInstructionsProps> = ({ onStart, isLoading }) => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Sound Test Instructions</h2>
        <p className="text-gray-600">
          Listen for the hollow sound that indicates a ripe watermelon
        </p>
      </div>

      <div className="space-y-4 mb-6">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-sm font-semibold">1</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Position the watermelon</h3>
            <p className="text-sm text-gray-600">
              Place the watermelon on a stable surface or hold it firmly in one hand
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-sm font-semibold">2</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Prepare to tap</h3>
            <p className="text-sm text-gray-600">
              Use your knuckles to give the watermelon a firm tap - not too hard, not too soft
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-sm font-semibold">3</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Listen for the sound</h3>
            <p className="text-sm text-gray-600">
              A ripe watermelon produces a deep, hollow sound. An unripe one sounds flat or dull
            </p>
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-yellow-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-yellow-800 mb-1">Tips for best results:</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Find a quiet environment to minimize background noise</li>
              <li>• Hold your phone close to the watermelon (6-12 inches away)</li>
              <li>• Tap the watermelon 2-3 times during recording</li>
              <li>• Try tapping different spots on the watermelon</li>
            </ul>
          </div>
        </div>
      </div>

      <button
        onClick={onStart}
        disabled={isLoading}
        className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Starting...
          </div>
        ) : (
          'Start Sound Test'
        )}
      </button>
    </div>
  );
};