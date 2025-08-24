import React from 'react';
import { AccuracyStatistics } from '../../services/assessmentHistory';

interface ProgressStatsProps {
  stats: AccuracyStatistics;
}

export const ProgressStats: React.FC<ProgressStatsProps> = ({ stats }) => {
  const getTrendIcon = (trend: number) => {
    if (trend > 5) {
      return (
        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      );
    } else if (trend < -5) {
      return (
        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
        </svg>
      );
    } else {
      return (
        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
        </svg>
      );
    }
  };

  const getTrendText = (trend: number) => {
    if (trend > 5) return 'Improving';
    if (trend < -5) return 'Declining';
    return 'Stable';
  };

  const getTrendColor = (trend: number) => {
    if (trend > 5) return 'text-green-600';
    if (trend < -5) return 'text-red-600';
    return 'text-gray-600';
  };

  const getAccuracyColor = (rate: number) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Assessments */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Assessments</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.totalAssessments}</p>
            <p className="text-xs text-gray-500">{stats.recentAssessments} in last 30 days</p>
          </div>
        </div>
      </div>

      {/* Average Score */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Average Score</p>
            <p className={`text-2xl font-semibold ${getScoreColor(stats.averageScore)}`}>
              {stats.averageScore}/100
            </p>
            <p className="text-xs text-gray-500">Best: {stats.bestScore}/100</p>
          </div>
        </div>
      </div>

      {/* Accuracy Rate */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Accuracy Rate</p>
            <p className={`text-2xl font-semibold ${getAccuracyColor(stats.accuracyRate)}`}>
              {stats.accuracyRate}%
            </p>
            <p className="text-xs text-gray-500">Based on taste feedback</p>
          </div>
        </div>
      </div>

      {/* Improvement Trend */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
              {getTrendIcon(stats.improvementTrend)}
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Trend</p>
            <p className={`text-2xl font-semibold ${getTrendColor(stats.improvementTrend)}`}>
              {getTrendText(stats.improvementTrend)}
            </p>
            <p className="text-xs text-gray-500">
              {stats.improvementTrend > 0 ? '+' : ''}{stats.improvementTrend} points
            </p>
          </div>
        </div>
      </div>

      {/* Progress Insights */}
      {stats.totalAssessments > 0 && (
        <div className="md:col-span-2 lg:col-span-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Progress Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800">Assessment Quality</h4>
              {stats.averageScore >= 80 ? (
                <p className="text-sm text-green-700">
                  🎉 Excellent! You're consistently making great watermelon choices.
                </p>
              ) : stats.averageScore >= 60 ? (
                <p className="text-sm text-yellow-700">
                  👍 Good progress! Your assessment skills are developing well.
                </p>
              ) : (
                <p className="text-sm text-red-700">
                  📚 Keep practicing! Each assessment helps you learn more about watermelon selection.
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800">Accuracy Feedback</h4>
              {stats.accuracyRate >= 80 ? (
                <p className="text-sm text-green-700">
                  🎯 Your predictions are very accurate! You're becoming a watermelon expert.
                </p>
              ) : stats.accuracyRate >= 60 ? (
                <p className="text-sm text-yellow-700">
                  📈 Good accuracy! Continue providing taste feedback to improve further.
                </p>
              ) : stats.accuracyRate > 0 ? (
                <p className="text-sm text-red-700">
                  🔄 Keep providing taste feedback - it helps calibrate your assessment skills.
                </p>
              ) : (
                <p className="text-sm text-gray-700">
                  💡 Add taste feedback to your assessments to track accuracy and improve your skills.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};