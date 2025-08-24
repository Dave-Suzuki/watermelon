import React from 'react';
import { WeightAnalysisResult } from '../../types/weight';

interface WeightAnalysisResultsProps {
  result: WeightAnalysisResult;
  onCompareAnother: () => void;
  onStartOver: () => void;
}

export const WeightAnalysisResults: React.FC<WeightAnalysisResultsProps> = ({ 
  result, 
  onCompareAnother, 
  onStartOver 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 70) return 'bg-green-100';
    if (score >= 50) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getWeightIcon = (weight: string) => {
    switch (weight) {
      case 'heavy':
        return (
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        );
      case 'medium':
        return (
          <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        );
      case 'light':
        return (
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getRecommendationIcon = (score: number) => {
    if (score >= 70) {
      return (
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    } else if (score >= 50) {
      return (
        <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      );
    } else {
      return (
        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <div className={`w-16 h-16 mx-auto mb-4 ${getScoreBgColor(result.score)} rounded-full flex items-center justify-center`}>
          {getRecommendationIcon(result.score)}
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Weight Analysis Complete</h2>
      </div>

      {/* Score Display */}
      <div className="text-center mb-6">
        <div className={`text-4xl font-bold ${getScoreColor(result.score)} mb-2`}>
          {result.score}/100
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <div 
            className={`h-3 rounded-full transition-all duration-500 ${
              result.score >= 70 ? 'bg-green-500' : 
              result.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${result.score}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600">
          Confidence: {Math.round(result.confidence * 100)}%
        </p>
      </div>

      {/* Weight Analysis Details */}
      <div className="space-y-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Weight Characteristics</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Weight Category:</span>
              <div className="flex items-center space-x-2">
                <span className="font-medium capitalize">{result.relativeWeight}</span>
                {getWeightIcon(result.relativeWeight)}
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Comparisons Made:</span>
              <span className="font-medium">{result.comparisonCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Size-to-Weight Ratio:</span>
              <span className="font-medium">{result.sizeToWeightRatio.toFixed(1)}</span>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h4 className="font-medium text-purple-900 mb-2">Analysis Summary:</h4>
          <p className="text-sm text-purple-800">
            {result.recommendation}
          </p>
        </div>
      </div>

      {/* Rankings Display */}
      {result.rankings.length > 1 && (
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Weight Rankings</h4>
          <div className="space-y-2">
            {result.rankings.slice(0, 5).map((ranking, index) => (
              <div 
                key={ranking.id} 
                className={`flex items-center justify-between p-3 rounded-lg ${
                  index === result.rankings.length - 1 ? 'bg-purple-50 border border-purple-200' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    ranking.rank === 1 ? 'bg-yellow-100 text-yellow-800' :
                    ranking.rank === 2 ? 'bg-gray-100 text-gray-800' :
                    ranking.rank === 3 ? 'bg-orange-100 text-orange-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    <span className="text-sm font-semibold">#{ranking.rank}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {ranking.relativeWeight > 7 ? 'Heavy' : ranking.relativeWeight > 4 ? 'Medium' : 'Light'}
                    </p>
                    <p className="text-sm text-gray-500 capitalize">
                      {ranking.estimatedSize} size
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {ranking.timestamp.toLocaleTimeString()}
                  </p>
                  {index === result.rankings.length - 1 && (
                    <p className="text-xs text-purple-600 font-medium">Current</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={onCompareAnother}
          className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors"
        >
          Compare Another Watermelon
        </button>
        
        <button
          onClick={onStartOver}
          className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          Start Over (Clear All)
        </button>
      </div>

      {/* Educational Tip */}
      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-green-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <div>
            <h4 className="font-medium text-green-800 mb-1">Remember</h4>
            <p className="text-sm text-green-700">
              The heaviest watermelon of similar size is usually the sweetest. Weight indicates water content, which correlates with sweetness.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};