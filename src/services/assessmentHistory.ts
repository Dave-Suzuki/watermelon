import { WatermelonAssessment } from '../types';
import { storageService } from './storage';

export interface AccuracyStatistics {
  totalAssessments: number;
  averageScore: number;
  accuracyRate: number; // Based on taste feedback
  improvementTrend: number; // Positive/negative trend
  bestScore: number;
  recentAssessments: number; // Last 30 days
}

export class AssessmentHistoryService {
  private readonly STORAGE_KEY = 'watermelon_assessments';

  constructor() {
    // Use the singleton storage service instance
  }

  /**
   * Save a new assessment to history
   */
  async saveAssessment(assessment: WatermelonAssessment): Promise<void> {
    try {
      const existingAssessments = await this.getAllAssessments();
      const updatedAssessments = [...existingAssessments, assessment];
      // Save each assessment individually since we don't have a bulk save method
      for (const assessment of updatedAssessments) {
        await storageService.saveAssessment(assessment);
      }
    } catch (error) {
      console.error('Failed to save assessment:', error);
      throw new Error('Failed to save assessment');
    }
  }

  /**
   * Get all assessments from history
   */
  async getAllAssessments(): Promise<WatermelonAssessment[]> {
    try {
      const assessments = await storageService.getAllAssessments();
      return assessments || [];
    } catch (error) {
      console.error('Failed to load assessments:', error);
      return [];
    }
  }

  /**
   * Get assessments with pagination
   */
  async getAssessments(limit?: number, offset?: number): Promise<WatermelonAssessment[]> {
    const allAssessments = await this.getAllAssessments();
    const sortedAssessments = allAssessments.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    if (limit !== undefined) {
      const start = offset || 0;
      return sortedAssessments.slice(start, start + limit);
    }

    return sortedAssessments;
  }

  /**
   * Get assessment by ID
   */
  async getAssessmentById(id: string): Promise<WatermelonAssessment | null> {
    const assessments = await this.getAllAssessments();
    return assessments.find(assessment => assessment.id === id) || null;
  }

  /**
   * Update assessment with taste feedback
   */
  async updateAssessmentTaste(id: string, tasteRating: number): Promise<void> {
    try {
      const assessments = await this.getAllAssessments();
      const assessmentIndex = assessments.findIndex(assessment => assessment.id === id);
      
      if (assessmentIndex === -1) {
        throw new Error('Assessment not found');
      }

      assessments[assessmentIndex].actualTasteRating = tasteRating;
      await storageService.updateAssessment(assessments[assessmentIndex]);
    } catch (error) {
      console.error('Failed to update assessment taste:', error);
      throw new Error('Failed to update assessment taste');
    }
  }

  /**
   * Delete assessment by ID
   */
  async deleteAssessment(id: string): Promise<void> {
    try {
      const assessments = await this.getAllAssessments();
      const filteredAssessments = assessments.filter(assessment => assessment.id !== id);
      await storageService.deleteAssessment(id);
    } catch (error) {
      console.error('Failed to delete assessment:', error);
      throw new Error('Failed to delete assessment');
    }
  }

  /**
   * Calculate accuracy statistics
   */
  async getAccuracyStatistics(): Promise<AccuracyStatistics> {
    const assessments = await this.getAllAssessments();
    
    if (assessments.length === 0) {
      return {
        totalAssessments: 0,
        averageScore: 0,
        accuracyRate: 0,
        improvementTrend: 0,
        bestScore: 0,
        recentAssessments: 0
      };
    }

    // Basic statistics
    const totalAssessments = assessments.length;
    const averageScore = assessments.reduce((sum, assessment) => sum + assessment.overallScore, 0) / totalAssessments;
    const bestScore = Math.max(...assessments.map(assessment => assessment.overallScore));

    // Recent assessments (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentAssessments = assessments.filter(assessment => 
      new Date(assessment.timestamp) >= thirtyDaysAgo
    ).length;

    // Accuracy rate based on taste feedback
    const assessmentsWithTaste = assessments.filter(assessment => 
      assessment.actualTasteRating !== undefined
    );
    
    let accuracyRate = 0;
    if (assessmentsWithTaste.length > 0) {
      const accurateAssessments = assessmentsWithTaste.filter(assessment => {
        const predicted = assessment.overallScore;
        const actual = (assessment.actualTasteRating! / 10) * 100; // Convert 1-10 to 0-100
        const difference = Math.abs(predicted - actual);
        return difference <= 20; // Within 20 points is considered accurate
      });
      accuracyRate = (accurateAssessments.length / assessmentsWithTaste.length) * 100;
    }

    // Improvement trend (compare first half vs second half of assessments)
    let improvementTrend = 0;
    if (assessments.length >= 4) {
      const midpoint = Math.floor(assessments.length / 2);
      const firstHalf = assessments.slice(0, midpoint);
      const secondHalf = assessments.slice(midpoint);
      
      const firstHalfAverage = firstHalf.reduce((sum, assessment) => sum + assessment.overallScore, 0) / firstHalf.length;
      const secondHalfAverage = secondHalf.reduce((sum, assessment) => sum + assessment.overallScore, 0) / secondHalf.length;
      
      improvementTrend = secondHalfAverage - firstHalfAverage;
    }

    return {
      totalAssessments,
      averageScore: Math.round(averageScore),
      accuracyRate: Math.round(accuracyRate),
      improvementTrend: Math.round(improvementTrend),
      bestScore,
      recentAssessments
    };
  }

  /**
   * Search assessments by criteria
   */
  async searchAssessments(filters: {
    recommendation?: 'buy' | 'skip' | 'uncertain';
    minScore?: number;
    maxScore?: number;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<WatermelonAssessment[]> {
    const assessments = await this.getAllAssessments();
    
    return assessments.filter(assessment => {
      if (filters.recommendation && assessment.recommendation !== filters.recommendation) {
        return false;
      }
      
      if (filters.minScore !== undefined && assessment.overallScore < filters.minScore) {
        return false;
      }
      
      if (filters.maxScore !== undefined && assessment.overallScore > filters.maxScore) {
        return false;
      }
      
      const assessmentDate = new Date(assessment.timestamp);
      if (filters.dateFrom && assessmentDate < filters.dateFrom) {
        return false;
      }
      
      if (filters.dateTo && assessmentDate > filters.dateTo) {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Export assessments data
   */
  async exportAssessments(): Promise<string> {
    const assessments = await this.getAllAssessments();
    return JSON.stringify(assessments, null, 2);
  }

  /**
   * Import assessments data
   */
  async importAssessments(data: string): Promise<void> {
    try {
      const importedAssessments = JSON.parse(data) as WatermelonAssessment[];
      
      // Validate imported data
      if (!Array.isArray(importedAssessments)) {
        throw new Error('Invalid data format');
      }
      
      // Merge with existing assessments, avoiding duplicates
      const existingAssessments = await this.getAllAssessments();
      const existingIds = new Set(existingAssessments.map(assessment => assessment.id));
      
      const newAssessments = importedAssessments.filter(assessment => 
        !existingIds.has(assessment.id)
      );
      
      const mergedAssessments = [...existingAssessments, ...newAssessments];
      // Import assessments individually
      for (const assessment of newAssessments) {
        await storageService.saveAssessment(assessment);
      }
    } catch (error) {
      console.error('Failed to import assessments:', error);
      throw new Error('Failed to import assessments');
    }
  }
}