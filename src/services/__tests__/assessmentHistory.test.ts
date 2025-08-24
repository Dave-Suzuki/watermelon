import { describe, it, expect, beforeEach, vi, Mocked } from 'vitest';
import { AssessmentHistoryService } from '../assessmentHistory';
import { WatermelonAssessment } from '../../types';
import { storageService } from '../storage';

// Mock the storageService singleton
vi.mock('../storage', () => ({
  storageService: {
    saveAssessment: vi.fn(),
    getAllAssessments: vi.fn(),
    updateAssessment: vi.fn(),
    deleteAssessment: vi.fn(),
    getAssessment: vi.fn(),
    savePreferences: vi.fn(),
    getPreferences: vi.fn(),
    clearAllData: vi.fn(),
    exportData: vi.fn(),
    importData: vi.fn(),
  },
}));

describe('AssessmentHistoryService', () => {
  let service: AssessmentHistoryService;
  const mockStorageService = storageService as Mocked<typeof storageService>;

  const mockAssessment: WatermelonAssessment = {
    id: 'test-1',
    timestamp: new Date('2024-01-01'),
    visualScore: 85,
    soundScore: 75,
    weightScore: 90,
    overallScore: 82,
    recommendation: 'buy',
    notes: 'Great watermelon!',
  };

  const mockAssessment2: WatermelonAssessment = {
    id: 'test-2',
    timestamp: new Date('2024-01-02'),
    visualScore: 45,
    soundScore: 30,
    weightScore: 40,
    overallScore: 40,
    recommendation: 'skip',
    actualTasteRating: 3,
  };

  beforeEach(() => {
    service = new AssessmentHistoryService();
    vi.clearAllMocks();
  });

  describe('saveAssessment', () => {
    it('should save new assessment to empty history', async () => {
      mockStorageService.getAllAssessments.mockResolvedValue([]);
      mockStorageService.saveAssessment.mockResolvedValue(undefined);

      await service.saveAssessment(mockAssessment);

      expect(mockStorageService.getAllAssessments).toHaveBeenCalledWith();
      expect(mockStorageService.saveAssessment).toHaveBeenCalledWith(mockAssessment);
    });

    it('should append assessment to existing history', async () => {
      const existingAssessments = [mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(existingAssessments);
      mockStorageService.saveAssessment.mockResolvedValue(undefined);

      await service.saveAssessment(mockAssessment);

      expect(mockStorageService.saveAssessment).toHaveBeenCalledWith(mockAssessment2);
      expect(mockStorageService.saveAssessment).toHaveBeenCalledWith(mockAssessment);
    });

    it('should handle storage errors', async () => {
      mockStorageService.getAllAssessments.mockResolvedValue([]);
      mockStorageService.saveAssessment.mockRejectedValue(new Error('Storage error'));

      await expect(service.saveAssessment(mockAssessment)).rejects.toThrow('Failed to save assessment');
    });
  });

  describe('getAllAssessments', () => {
    it('should return all assessments', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.getAllAssessments();

      expect(result).toEqual(assessments);
      expect(mockStorageService.getAllAssessments).toHaveBeenCalledWith();
    });

    it('should return empty array when no assessments exist', async () => {
      mockStorageService.getAllAssessments.mockResolvedValue([]);

      const result = await service.getAllAssessments();

      expect(result).toEqual([]);
    });

    it('should handle storage errors gracefully', async () => {
      mockStorageService.getAllAssessments.mockRejectedValue(new Error('Storage error'));

      const result = await service.getAllAssessments();

      expect(result).toEqual([]);
    });
  });

  describe('getAssessments', () => {
    it('should return assessments sorted by timestamp descending', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.getAssessments();

      expect(result[0].timestamp).toEqual(new Date('2024-01-02'));
      expect(result[1].timestamp).toEqual(new Date('2024-01-01'));
    });

    it('should apply limit and offset', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.getAssessments(1, 1);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('test-1');
    });
  });

  describe('updateAssessmentTaste', () => {
    it('should update taste rating for existing assessment', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);
      mockStorageService.updateAssessment.mockResolvedValue(undefined);

      await service.updateAssessmentTaste('test-1', 8);

      const expectedAssessment = { ...mockAssessment, actualTasteRating: 8 };
      expect(mockStorageService.updateAssessment).toHaveBeenCalledWith(expectedAssessment);
    });

    it('should throw error for non-existent assessment', async () => {
      mockStorageService.getAllAssessments.mockResolvedValue([mockAssessment]);

      await expect(service.updateAssessmentTaste('non-existent', 5)).rejects.toThrow('Failed to update assessment taste');
    });
  });

  describe('getAccuracyStatistics', () => {
    it('should return zero statistics for empty history', async () => {
      mockStorageService.getAllAssessments.mockResolvedValue([]);

      const stats = await service.getAccuracyStatistics();

      expect(stats).toEqual({
        totalAssessments: 0,
        averageScore: 0,
        accuracyRate: 0,
        improvementTrend: 0,
        bestScore: 0,
        recentAssessments: 0,
      });
    });

    it('should calculate basic statistics correctly', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const stats = await service.getAccuracyStatistics();

      expect(stats.totalAssessments).toBe(2);
      expect(stats.averageScore).toBe(61); // (82 + 40) / 2
      expect(stats.bestScore).toBe(82);
    });

    it('should calculate accuracy rate based on taste feedback', async () => {
      const assessmentWithTaste: WatermelonAssessment = {
        ...mockAssessment,
        actualTasteRating: 8, // 80/100, close to predicted 82
      };
      const assessments = [assessmentWithTaste, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const stats = await service.getAccuracyStatistics();

      expect(stats.accuracyRate).toBe(100); // 1 out of 1 assessments with taste feedback is accurate (only assessmentWithTaste has taste rating)
    });

    it('should calculate improvement trend', async () => {
      // Create 4 assessments to meet the minimum requirement for trend calculation
      const assessments = [
        { ...mockAssessment2, id: 'test-1', timestamp: new Date('2024-01-01'), overallScore: 30 },
        { ...mockAssessment2, id: 'test-2', timestamp: new Date('2024-01-02'), overallScore: 50 },
        { ...mockAssessment, id: 'test-3', timestamp: new Date('2024-01-03'), overallScore: 70 },
        { ...mockAssessment, id: 'test-4', timestamp: new Date('2024-01-04'), overallScore: 90 },
      ];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const stats = await service.getAccuracyStatistics();

      expect(stats.improvementTrend).toBe(40); // (70+90)/2 - (30+50)/2 = 80 - 40 = 40
    });
  });

  describe('searchAssessments', () => {
    it('should filter by recommendation', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.searchAssessments({ recommendation: 'buy' });

      expect(result).toHaveLength(1);
      expect(result[0].recommendation).toBe('buy');
    });

    it('should filter by score range', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.searchAssessments({ minScore: 50 });

      expect(result).toHaveLength(1);
      expect(result[0].overallScore).toBeGreaterThanOrEqual(50);
    });

    it('should filter by date range', async () => {
      const assessments = [mockAssessment, mockAssessment2];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.searchAssessments({
        dateFrom: new Date('2024-01-02'),
        dateTo: new Date('2024-01-03'),
      });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('test-2');
    });
  });

  describe('exportAssessments', () => {
    it('should export assessments as JSON string', async () => {
      const assessments = [mockAssessment];
      mockStorageService.getAllAssessments.mockResolvedValue(assessments);

      const result = await service.exportAssessments();

      expect(result).toBe(JSON.stringify(assessments, null, 2));
    });
  });

  describe('importAssessments', () => {
    it('should import valid assessment data', async () => {
      const existingAssessments = [mockAssessment];
      const importData = JSON.stringify([mockAssessment2]);

      mockStorageService.getAllAssessments.mockResolvedValue(existingAssessments);
      mockStorageService.saveAssessment.mockResolvedValue(undefined);

      await service.importAssessments(importData);

      expect(mockStorageService.saveAssessment).toHaveBeenCalledWith({
        ...mockAssessment2,
        timestamp: expect.any(Date),
      });
    });

    it('should avoid duplicate imports', async () => {
      const existingAssessments = [mockAssessment];
      const importData = JSON.stringify([mockAssessment]); // Same assessment

      mockStorageService.getAllAssessments.mockResolvedValue(existingAssessments);

      await service.importAssessments(importData);

      expect(mockStorageService.saveAssessment).not.toHaveBeenCalled();
    });

    it('should handle invalid import data', async () => {
      const invalidData = 'invalid json';

      await expect(service.importAssessments(invalidData)).rejects.toThrow('Failed to import assessments');
    });
  });
});