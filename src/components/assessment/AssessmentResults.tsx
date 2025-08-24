import React, { useState } from 'react';
import { AssessmentResult } from '../../types';

interface AssessmentResultsProps {
  result: AssessmentResult;
  onSave: (notes?: string) => void;
  onRestart: () => void;
  onCancel?: () => void;
}

export const AssessmentResults: React.FC<AssessmentResultsProps> = ({
  result,
  onSave,
  onRestart,
  onCancel
}) => {
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBackground = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'buy':
        return '✅';
      case 'skip':
        return '❌';
      case 'uncertain':
        return '⚠️';
      default:
        return '❓';
    }
  };

  const getRecommendationText = (recommendation: string) => {
    switch (recommendation) {
      case 'buy':
        return 'Recommended to Buy';
      case 'skip':
        return 'Skip This Watermelon';
      case 'uncertain':
        return 'Consider Your Preferences';
      default:
        return 'Unknown';
    }
  };

  const handleSave = () => {
    onSave(notes.trim() || undefined);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Assessment Complete</h2>
        
        {/* Score display */}
        <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${getScoreBackground(result.score)} mb-4`}>
          <span className={`text-3xl font-bold ${getScoreColor(result.score)}`}>
            {result.score}
          </span>
        </div>
        
        {/* Recommendation */}
        <div className="mb-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <span className="text-2xl">{getRecommendationIcon(result.recommendation)}</span>
            <h3 className={`text-lg font-semibold ${getScoreColor(result.score)}`}>
              {getRecommendationText(result.recommendation)}
            </h3>
          </div>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-gray-800 mb-2">Assessment Details</h4>
        <p className="text-sm text-gray-600 leading-relaxed">
          {result.explanation}
        </p>
      </div>

      {/* Score breakdown */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-800 mb-3">Score Breakdown</h4>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Overall Score</span>
            <span className={`font-medium ${getScoreColor(result.score)}`}>
              {result.score}/100
            </span>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                result.score >= 80 ? 'bg-green-500' :
                result.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${result.score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Notes section */}
      {showNotes && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any additional observations..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            rows={3}
          />
        </div>
      )}

      {/* Action buttons */}
      <div className="space-y-3">
        <button
          onClick={handleSave}
          className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 transition-colors"
        >
          Save Assessment
        </button>
        
        {!showNotes && (
          <button
            onClick={() => setShowNotes(true)}
            className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Add Notes
          </button>
        )}
        
        <div className="flex space-x-3">
          <button
            onClick={onRestart}
            className="flex-1 bg-green-100 text-green-700 py-2 px-4 rounded-lg font-medium hover:bg-green-200 transition-colors"
          >
            Assess Another
          </button>
          
          {onCancel && (
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};