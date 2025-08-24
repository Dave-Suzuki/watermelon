import React, { useState } from 'react';
import { WatermelonAssessment } from '../../types';

interface TasteFeedbackModalProps {
  assessment: WatermelonAssessment;
  onSubmit: (rating: number) => void;
  onClose: () => void;
}

export const TasteFeedbackModal: React.FC<TasteFeedbackModalProps> = ({
  assessment,
  onSubmit,
  onClose
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(rating);
  };

  const getRatingText = (value: number) => {
    const ratings = {
      1: 'Terrible - Very disappointing',
      2: 'Poor - Not good at all',
      3: 'Below Average - Not what I expected',
      4: 'Fair - Okay but could be better',
      5: 'Average - As expected',
      6: 'Good - Better than expected',
      7: 'Very Good - Quite satisfying',
      8: 'Great - Really enjoyed it',
      9: 'Excellent - Outstanding taste',
      10: 'Perfect - The best watermelon ever!'
    };
    return ratings[value as keyof typeof ratings] || '';
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'buy': return 'text-green-600 bg-green-100';
      case 'skip': return 'text-red-600 bg-red-100';
      case 'uncertain': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">How did it taste?</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Assessment Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Assessment Score:</span>
            <span className="font-semibold text-gray-900">{assessment.overallScore}/100</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Recommendation:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getRecommendationColor(assessment.recommendation)}`}>
              {assessment.recommendation}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Date:</span>
            <span className="text-sm text-gray-900">
              {new Date(assessment.timestamp).toLocaleDateString()}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Rate the actual taste (1-10):
            </label>
            
            {/* Star Rating */}
            <div className="flex space-x-1 mb-3">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoveredRating(value)}
                  onMouseLeave={() => setHoveredRating(null)}
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-colors ${
                    value <= (hoveredRating || rating)
                      ? 'bg-yellow-400 border-yellow-400 text-white'
                      : 'bg-white border-gray-300 text-gray-400 hover:border-yellow-400'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            {/* Rating Description */}
            <p className="text-sm text-gray-600 text-center">
              {getRatingText(hoveredRating || rating)}
            </p>
          </div>

          {/* Comparison with Prediction */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-blue-900 mb-2">Prediction vs Reality</h4>
            <div className="flex justify-between text-sm">
              <span className="text-blue-700">
                Predicted: {assessment.overallScore}/100
              </span>
              <span className="text-blue-700">
                Actual: {rating * 10}/100
              </span>
            </div>
            <div className="mt-2">
              {Math.abs(assessment.overallScore - (rating * 10)) <= 20 ? (
                <p className="text-green-700 text-sm">
                  🎯 Great prediction! You're getting better at assessing watermelons.
                </p>
              ) : (
                <p className="text-yellow-700 text-sm">
                  📚 This feedback will help improve your future assessments.
                </p>
              )}
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};