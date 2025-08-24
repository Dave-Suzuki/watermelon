import React, { useState, useEffect } from 'react';
import { AssessmentHistoryService } from '../../services/assessmentHistory';
import type { AccuracyStatistics } from '../../services/assessmentHistory';
import type { WatermelonAssessment } from '../../types';
import { ProgressStats } from './ProgressStats';
import { TasteFeedbackModal } from './TasteFeedbackModal';
import { AssessmentHistoryList } from './AssessmentHistoryList';

const assessmentHistoryService = new AssessmentHistoryService();

export const ProgressDashboard: React.FC = () => {
  const [stats, setStats] = useState<AccuracyStatistics | null>(null);
  const [recentAssessments, setRecentAssessments] = useState<WatermelonAssessment[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<WatermelonAssessment | null>(null);
  const [showTasteFeedback, setShowTasteFeedback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [statisticsData, assessmentsData] = await Promise.all([
        assessmentHistoryService.getAccuracyStatistics(),
        assessmentHistoryService.getAssessments(10) // Get last 10 assessments
      ]);
      
      setStats(statisticsData);
      setRecentAssessments(assessmentsData);
    } catch (err) {
      setError('Failed to load progress data');
      console.error('Error loading progress data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTasteFeedback = (assessment: WatermelonAssessment) => {
    setSelectedAssessment(assessment);
    setShowTasteFeedback(true);
  };

  const handleTasteFeedbackSubmit = async (rating: number) => {
    if (!selectedAssessment) return;

    try {
      await assessmentHistoryService.updateAssessmentTaste(selectedAssessment.id, rating);
      setShowTasteFeedback(false);
      setSelectedAssessment(null);
      await loadData(); // Refresh data
    } catch (err) {
      setError('Failed to save taste feedback');
      console.error('Error saving taste feedback:', err);
    }
  };

  const handleDeleteAssessment = async (id: string) => {
    try {
      await assessmentHistoryService.deleteAssessment(id);
      await loadData(); // Refresh data
    } catch (err) {
      setError('Failed to delete assessment');
      console.error('Error deleting assessment:', err);
    }
  };

  const handleExportData = async () => {
    try {
      const data = await assessmentHistoryService.exportAssessments();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `watermelon-assessments-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to export data');
      console.error('Error exporting data:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-800">{error}</p>
          </div>
          <button
            onClick={loadData}
            className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Progress</h1>
        <button
          onClick={handleExportData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>Export Data</span>
        </button>
      </div>

      {stats && <ProgressStats stats={stats} />}

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Assessments</h2>
        {recentAssessments && recentAssessments.length > 0 ? (
          <AssessmentHistoryList
            assessments={recentAssessments}
            onAddTasteFeedback={handleAddTasteFeedback}
            onDeleteAssessment={handleDeleteAssessment}
          />
        ) : (
          <div className="text-center py-8">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assessments yet</h3>
            <p className="text-gray-600">Start assessing watermelons to track your progress!</p>
          </div>
        )}
      </div>

      {showTasteFeedback && selectedAssessment && (
        <TasteFeedbackModal
          assessment={selectedAssessment}
          onSubmit={handleTasteFeedbackSubmit}
          onClose={() => {
            setShowTasteFeedback(false);
            setSelectedAssessment(null);
          }}
        />
      )}
    </div>
  );
};