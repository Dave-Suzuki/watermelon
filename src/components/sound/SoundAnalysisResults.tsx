import React from 'react';
import { SoundAnalysisResult } from '../../types/sound';

interface SoundAnalysisResultsProps {
  result: SoundAnalysisResult;
  onRetry: () => void;
}

export const SoundAnalysisResults: React.FC<SoundAnalysisResultsProps> = ({ result, onRetry }) => {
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

  const getSoundTypeDescription = (soundType: string) => {
    switch (soundType) {
      case 'deep':
        return 'Deep, resonant sound - excellent indicator of ripeness';
      case 'hollow':
        return 'Hollow sound - good sign of water content';
      case 'flat':
        return 'Flat, dull sound - may indicate unripe fruit';
      default:
        return 'Sound analysis complete';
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
        <h2 className="text-xl font-bold text-gray-900 mb-2">Sound Analysis Complete</h2>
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

      {/* Sound Analysis Details */}
      <div className="space-y-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Sound Characteristics</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Sound Type:</span>
              <span className="font-medium capitalize">{result.tapSoundType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Resonance Quality:</span>
              <span className="font-medium">{result.resonanceQuality.toFixed(1)}/10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dominant Frequency:</span>
              <span className="font-medium">{Math.round(result.dominantFrequency)} Hz</span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">What this means:</h4>
          <p className="text-sm text-blue-800 mb-2">
            {getSoundTypeDescription(result.tapSoundType)}
          </p>
          <p className="text-sm text-blue-700">
            {result.recommendation}
          </p>
        </div>
      </div>

      {/* Frequency Visualization */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Frequency Pattern</h4>
        <div className="flex items-end justify-center space-x-1 h-20">
          {result.frequencyPattern.slice(0, 20).map((amplitude, index) => (
            <div
              key={index}
              className="bg-blue-500 rounded-t"
              style={{
                width: '8px',
                height: `${Math.max(4, amplitude * 80)}px`
              }}
            ></div>
          ))}
        </div>
        <div className="text-center mt-2">
          <span className="text-xs text-gray-500">Audio frequency distribution</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={onRetry}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Test Another Spot
        </button>
        
        <div className="text-center">
          <button className="text-gray-500 hover:text-gray-700 text-sm">
            Learn More About Watermelon Sounds
          </button>
        </div>
      </div>

      {/* Educational Tip */}
      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-green-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <div>
            <h4 className="font-medium text-green-800 mb-1">Pro Tip</h4>
            <p className="text-sm text-green-700">
              Try tapping different spots on the watermelon. A consistently hollow sound across the surface is the best indicator of ripeness.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};