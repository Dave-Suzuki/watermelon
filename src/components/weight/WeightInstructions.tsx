import React from 'react';

interface WeightInstructionsProps {
  onStart: () => void;
  onSwitchToManual: () => void;
  comparedCount: number;
  isLoading: boolean;
}

export const WeightInstructions: React.FC<WeightInstructionsProps> = ({ 
  onStart, 
  onSwitchToManual, 
  comparedCount, 
  isLoading 
}) => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Weight Comparison</h2>
        <p className="text-gray-600">
          Compare watermelon weights to find the heaviest one
        </p>
        {comparedCount > 0 && (
          <p className="text-sm text-purple-600 mt-2">
            {comparedCount} watermelon{comparedCount !== 1 ? 's' : ''} compared so far
          </p>
        )}
      </div>

      <div className="space-y-4 mb-6">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
            <span className="text-purple-600 text-sm font-semibold">1</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Hold your phone securely</h3>
            <p className="text-sm text-gray-600">
              Keep your phone in your dominant hand with a firm grip
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
            <span className="text-purple-600 text-sm font-semibold">2</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Lift the watermelon</h3>
            <p className="text-sm text-gray-600">
              Use your other hand to lift the watermelon up and down gently for 5 seconds
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
            <span className="text-purple-600 text-sm font-semibold">3</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Feel the weight</h3>
            <p className="text-sm text-gray-600">
              Pay attention to how heavy the watermelon feels as you lift it
            </p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-800 mb-1">Why weight matters:</h4>
            <p className="text-sm text-blue-700">
              Heavier watermelons typically contain more water and are sweeter. Compare multiple watermelons to find the heaviest one of similar size.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={onStart}
          disabled={isLoading}
          className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Detecting...
            </div>
          ) : (
            'Start Weight Detection'
          )}
        </button>

        <button
          onClick={onSwitchToManual}
          className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          Use Manual Comparison Instead
        </button>
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Motion detection uses your device's accelerometer to measure lifting effort
        </p>
      </div>
    </div>
  );
};