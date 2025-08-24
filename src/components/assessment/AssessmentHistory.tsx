import React, { useState, useEffect } from 'react';
import { WatermelonAssessment } from '../../types';
import { AssessmentHistoryService, AccuracyStatistics } from '../../services/assessmentHistory';

interface AssessmentHistoryProps {
  onAssessmentSelect?: (assessment: WatermelonAssessment) => void;
}

export const AssessmentHistory: React.FC<AssessmentHistoryProps> = ({
  onAssessmentSelect
}) => {
  const [assessments, setAssessments] = useState<WatermelonAssessment[]>([]);
  const [statistics, setStatistics] = useState<AccuracyStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'buy' | 'skip' | 'uncertain'>('all');
  const [showStatistics, setShowStatistics] = useState(false);

  const historyService = new AssessmentHistoryService();

  useEffect(() => {
    loadData();
  }, [selectedFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allAssessments, stats] = await Promise.all([
        selectedFilter === 'all' 
          ? historyService.getAssessments(50) // Load last 50 assessments
          : historyService.searchAssessments({ recommendation: selectedFilter }),
        historyService.getAccuracyStatistics()
      ]);
      
      setAssessments(allAssessments);
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load assessment history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTasteRating = async (assessmentId: string, rating: number) => {
    try {
      await historyService.updateAssessmentTaste(assessmentId, rating);
      await loadData(); // Reload to update statistics
    } catch (error) {
      console.error('Failed to update taste rating:', error);
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'buy': return '✅';
      case 'skip': return '❌';
      case 'uncertain': return '⚠️';
      default: return '❓';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Assessment History</h2>
            <button
              onClick={() => setShowStatistics(!showStatistics)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              {showStatistics ? 'Hide Stats' : 'Show Stats'}
            </button>
          </div>

          {/* Statistics Panel */}
          {showStatistics && statistics && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-gray-800 mb-3">Your Progress</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{statistics.totalAssessments}</div>
                  <div className="text-sm text-gray-600">Total Assessments</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{statistics.averageScore}</div>
                  <div className="text-sm text-gray-600">Average Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{statistics.accuracyRate}%</div>
                  <div className="text-sm text-gray-600">Accuracy Rate</div>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-bold ${statistics.improvementTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {statistics.improvementTrend >= 0 ? '+' : ''}{statistics.improvementTrend}
                  </div>
                  <div className="text-sm text-gray-600">Improvement</div>
                </div>
              </div>
            </div>
          )}

          {/* Filter buttons */}
          <div className="flex space-x-2">
            {(['all', 'buy', 'skip', 'uncertain'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedFilter === filter
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Assessment List */}
        <div className="divide-y divide-gray-200">
          {assessments.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>No assessments found.</p>
              <p className="text-sm mt-2">Start assessing watermelons to see your history here!</p>
            </div>
          ) : (
            assessments.map((assessment) => (
              <div
                key={assessment.id}
                className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => onAssessmentSelect?.(assessment)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">
                      {getRecommendationIcon(assessment.recommendation)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-lg font-semibold ${getScoreColor(assessment.overallScore)}`}>
                          {assessment.overallScore}/100
                        </span>
                        <span className="text-sm text-gray-500">
                          {assessment.recommendation}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {formatDate(assessment.timestamp)}
                      </div>
                      {assessment.notes && (
                        <div className="text-sm text-gray-500 mt-1 italic">
                          "{assessment.notes}"
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Taste rating */}
                    {assessment.actualTasteRating ? (
                      <div className="text-center">
                        <div className="text-sm text-gray-500">Actual Taste</div>
                        <div className="text-lg font-semibold text-orange-600">
                          {assessment.actualTasteRating}/10
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="text-xs text-gray-400">Rate taste?</div>
                        <select
                          onChange={(e) => {
                            const rating = parseInt(e.target.value);
                            if (rating > 0) {
                              handleTasteRating(assessment.id, rating);
                            }
                          }}
                          className="text-sm border border-gray-300 rounded px-2 py-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="">Rate</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(rating => (
                            <option key={rating} value={rating}>{rating}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Score breakdown */}
                    <div className="text-right text-sm text-gray-500">
                      <div>V: {assessment.visualScore}</div>
                      <div>S: {assessment.soundScore}</div>
                      <div>W: {assessment.weightScore}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};