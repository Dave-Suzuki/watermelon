import React from 'react';
import { WatermelonWeightRanking } from '../../types/weight';

interface ManualWeightComparisonProps {
  comparedWatermelons: WatermelonWeightRanking[];
  onWeightSelected: (weight: 'light' | 'medium' | 'heavy') => void;
  onStartOver: () => void;
}

export const ManualWeightComparison: React.FC<ManualWeightComparisonProps> = ({
  comparedWatermelons,
  onWeightSelected,
  onStartOver
}) => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Manual Weight Comparison</h2>
        <p className="text-gray-600">
          Lift the watermelon and rate how heavy it feels
        </p>
        {comparedWatermelons.length > 0 && (
          <p className="text-sm text-green-600 mt-2">
            {comparedWatermelons.length} watermelon{comparedWatermelons.length !== 1 ? 's' : ''} compared so far
          </p>
        )}
      </div>

      {/* Previous Comparisons */}
      {comparedWatermelons.length > 0 && (
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Previous Comparisons</h3>
          <div className="space-y-2">
            {comparedWatermelons.map((watermelon, index) => (
              <div key={watermelon.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 text-sm font-semibold">#{watermelon.rank}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">
                      {watermelon.relativeWeight > 7 ? 'Heavy' : watermelon.relativeWeight > 4 ? 'Medium' : 'Light'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {watermelon.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    Rank #{watermelon.rank}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {watermelon.estimatedSize} size
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mb-6">
        <h3 className="font-medium text-gray-900 mb-3">How to Compare</h3>
        <div className="space-y-2">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-semibold">1</span>
            </div>
            <p className="text-sm text-gray-600">
              Lift the watermelon with both hands
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-semibold">2</span>
            </div>
            <p className="text-sm text-gray-600">
              Compare it to other watermelons you've lifted
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-semibold">3</span>
            </div>
            <p className="text-sm text-gray-600">
              Select the weight category that best describes it
            </p>
          </div>
        </div>
      </div>

      {/* Weight Selection */}
      <div className="space-y-3 mb-6">
        <h3 className="font-medium text-gray-900">How heavy does this watermelon feel?</h3>
        
        <button
          onClick={() => onWeightSelected('light')}
          className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Light</h4>
              <p className="text-sm text-gray-600">Easy to lift, feels hollow or less dense</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onWeightSelected('medium')}
          className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Medium</h4>
              <p className="text-sm text-gray-600">Moderate weight, feels balanced</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onWeightSelected('heavy')}
          className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Heavy</h4>
              <p className="text-sm text-gray-600">Requires effort to lift, feels dense and full</p>
            </div>
          </div>
        </button>
      </div>

      {/* Actions */}
      {comparedWatermelons.length > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={onStartOver}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
          >
            Start Over (Clear All Comparisons)
          </button>
        </div>
      )}

      {/* Educational Tip */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-800 mb-1">Pro Tip</h4>
            <p className="text-sm text-blue-700">
              Compare watermelons of similar size. A heavier watermelon typically contains more water and will be sweeter.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};