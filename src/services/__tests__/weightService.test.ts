import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WeightService } from '../weightService';

// Mock DeviceMotionEvent
const mockDeviceMotionEvent = vi.fn();

describe('WeightService', () => {
  let weightService: WeightService;

  beforeEach(() => {
    weightService = new WeightService();
    vi.clearAllMocks();
    
    // Setup basic window mock
    Object.defineProperty(global, 'window', {
      value: {
        DeviceMotionEvent: mockDeviceMotionEvent,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn()
      },
      writable: true
    });
  });

  describe('requestMotionPermission', () => {
    it('should return true when DeviceMotionEvent is available and no permission needed', async () => {
      mockDeviceMotionEvent.requestPermission = undefined;

      const result = await weightService.requestMotionPermission();

      expect(result).toBe(true);
    });

    it('should return true when permission is granted on iOS', async () => {
      mockDeviceMotionEvent.requestPermission = vi.fn().mockResolvedValue('granted');

      const result = await weightService.requestMotionPermission();

      expect(result).toBe(true);
      expect(mockDeviceMotionEvent.requestPermission).toHaveBeenCalled();
    });

    it('should return false when permission is denied on iOS', async () => {
      mockDeviceMotionEvent.requestPermission = vi.fn().mockResolvedValue('denied');

      const result = await weightService.requestMotionPermission();

      expect(result).toBe(false);
    });

    it('should return false when DeviceMotionEvent is not available', async () => {
      Object.defineProperty(global, 'window', {
        value: { DeviceMotionEvent: undefined },
        writable: true
      });

      const result = await weightService.requestMotionPermission();

      expect(result).toBe(false);
    });

    it('should handle permission request errors', async () => {
      mockDeviceMotionEvent.requestPermission = vi.fn().mockRejectedValue(new Error('Permission error'));

      const result = await weightService.requestMotionPermission();

      expect(result).toBe(false);
    });
  });

  describe('analyzeWeightComparison', () => {
    it('should throw error when no watermelons to compare', () => {
      expect(() => weightService.analyzeWeightComparison()).toThrow('No watermelons to compare');
    });

    it('should return analysis result after adding watermelons', () => {
      // Add some manual comparisons
      weightService.addManualWeightComparison('heavy');
      weightService.addManualWeightComparison('medium');
      weightService.addManualWeightComparison('light');

      const result = weightService.analyzeWeightComparison();

      expect(result).toHaveProperty('relativeWeight');
      expect(result).toHaveProperty('comparisonCount', 3);
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('recommendation');
      expect(result).toHaveProperty('rankings');
      expect(result.rankings).toHaveLength(3);
    });

    it('should calculate correct rankings', () => {
      weightService.addManualWeightComparison('light');
      weightService.addManualWeightComparison('heavy');
      weightService.addManualWeightComparison('medium');

      const result = weightService.analyzeWeightComparison();

      // Heavy should be rank 1, medium rank 2, light rank 3
      const heavyWatermelon = result.rankings.find(r => r.relativeWeight === 9);
      const mediumWatermelon = result.rankings.find(r => r.relativeWeight === 6);
      const lightWatermelon = result.rankings.find(r => r.relativeWeight === 3);

      expect(heavyWatermelon?.rank).toBe(1);
      expect(mediumWatermelon?.rank).toBe(2);
      expect(lightWatermelon?.rank).toBe(3);
    });

    it('should provide appropriate recommendations based on ranking', () => {
      weightService.addManualWeightComparison('heavy');
      const result = weightService.analyzeWeightComparison();

      expect(result.recommendation).toContain('rank #1');
    });
  });

  describe('addManualWeightComparison', () => {
    it('should add watermelon with correct weight values', () => {
      const lightWatermelon = weightService.addManualWeightComparison('light');
      const mediumWatermelon = weightService.addManualWeightComparison('medium');
      const heavyWatermelon = weightService.addManualWeightComparison('heavy');

      expect(lightWatermelon.relativeWeight).toBe(3);
      expect(lightWatermelon.estimatedSize).toBe('small');

      expect(mediumWatermelon.relativeWeight).toBe(6);
      expect(mediumWatermelon.estimatedSize).toBe('medium');

      expect(heavyWatermelon.relativeWeight).toBe(9);
      expect(heavyWatermelon.estimatedSize).toBe('large');
    });

    it('should update rankings after adding watermelon', () => {
      weightService.addManualWeightComparison('medium');
      weightService.addManualWeightComparison('heavy');

      const watermelons = weightService.getComparedWatermelons();
      
      expect(watermelons[0].rank).toBe(1); // Heavy should be first
      expect(watermelons[1].rank).toBe(2); // Medium should be second
    });
  });

  describe('getComparedWatermelons', () => {
    it('should return empty array initially', () => {
      const watermelons = weightService.getComparedWatermelons();
      expect(watermelons).toEqual([]);
    });

    it('should return all compared watermelons', () => {
      weightService.addManualWeightComparison('light');
      weightService.addManualWeightComparison('heavy');

      const watermelons = weightService.getComparedWatermelons();
      expect(watermelons).toHaveLength(2);
    });
  });

  describe('clearComparisons', () => {
    it('should clear all comparisons and reset counter', () => {
      weightService.addManualWeightComparison('heavy');
      weightService.addManualWeightComparison('light');

      expect(weightService.getComparedWatermelons()).toHaveLength(2);

      weightService.clearComparisons();

      expect(weightService.getComparedWatermelons()).toHaveLength(0);
    });
  });

  describe('getCurrentMotionMagnitude', () => {
    it('should return 0 when no motion data', () => {
      const magnitude = weightService.getCurrentMotionMagnitude();
      expect(magnitude).toBe(0);
    });
  });

  describe('motion data analysis', () => {
    it('should calculate relative weight based on motion patterns', () => {
      // This tests the private methods indirectly through manual comparison
      const lightWatermelon = weightService.addManualWeightComparison('light');
      const heavyWatermelon = weightService.addManualWeightComparison('heavy');

      expect(heavyWatermelon.relativeWeight).toBeGreaterThan(lightWatermelon.relativeWeight);
    });

    it('should estimate size based on relative weight', () => {
      const lightWatermelon = weightService.addManualWeightComparison('light');
      const mediumWatermelon = weightService.addManualWeightComparison('medium');
      const heavyWatermelon = weightService.addManualWeightComparison('heavy');

      expect(lightWatermelon.estimatedSize).toBe('small');
      expect(mediumWatermelon.estimatedSize).toBe('medium');
      expect(heavyWatermelon.estimatedSize).toBe('large');
    });
  });

  describe('confidence calculation', () => {
    it('should increase confidence with more comparisons', () => {
      weightService.addManualWeightComparison('heavy');
      const result1 = weightService.analyzeWeightComparison();

      weightService.addManualWeightComparison('medium');
      const result2 = weightService.analyzeWeightComparison();

      weightService.addManualWeightComparison('light');
      const result3 = weightService.analyzeWeightComparison();

      expect(result3.confidence).toBeGreaterThan(result2.confidence);
      expect(result2.confidence).toBeGreaterThan(result1.confidence);
    });

    it('should cap confidence at 1.0', () => {
      // Add many comparisons
      for (let i = 0; i < 10; i++) {
        weightService.addManualWeightComparison('heavy');
      }

      const result = weightService.analyzeWeightComparison();
      expect(result.confidence).toBeLessThanOrEqual(1.0);
    });
  });

  describe('startWeightDetection error handling', () => {
    it('should reject if DeviceMotionEvent is not supported', async () => {
      Object.defineProperty(global, 'window', {
        value: { DeviceMotionEvent: undefined },
        writable: true
      });

      await expect(weightService.startWeightDetection()).rejects.toThrow('Device motion not supported');
    });
  });
});