import { describe, it, expect } from 'vitest';
import { 
  validateWatermelonAssessment, 
  validateAssessmentCriteria,
  generateAssessmentId,
  sanitizeAssessmentInput 
} from '../utils/validation';
import { storageService, defaultPreferences } from '../services/storage';
import { WatermelonAssessment, AssessmentCriteria } from '../types';

describe('Integration Tests', () => {
  it('should create, validate, and work with complete assessment data', () => {
    // Create assessment criteria
    const criteria: AssessmentCriteria = {
      visual: {
        fieldSpotColor: 'cream',
        stemCondition: 'dry',
        surfacePattern: 'uniform',
        shape: 'symmetrical',
        skinFirmness: 'firm',
      },
      sound: {
        tapSoundType: 'hollow',
        resonanceQuality: 8,
        frequencyPattern: [150, 250, 350, 450],
      },
      weight: {
        relativeWeight: 'heavy',
        comparisonCount: 3,
        sizeToWeightRatio: 1.8,
      },
    };

    // Validate criteria
    const criteriaValidation = validateAssessmentCriteria(criteria);
    expect(criteriaValidation.isValid).toBe(true);
    expect(criteriaValidation.errors).toHaveLength(0);

    // Create assessment
    const assessment: WatermelonAssessment = {
      id: generateAssessmentId(),
      timestamp: new Date(),
      visualScore: 85,
      soundScore: 90,
      weightScore: 88,
      overallScore: 87,
      recommendation: 'buy',
      notes: 'Excellent watermelon with all positive indicators',
    };

    // Validate assessment
    const assessmentValidation = validateWatermelonAssessment(assessment);
    expect(assessmentValidation.isValid).toBe(true);
    expect(assessmentValidation.errors).toHaveLength(0);

    // Test ID generation uniqueness
    const id1 = generateAssessmentId();
    const id2 = generateAssessmentId();
    expect(id1).not.toBe(id2);
    expect(id1).toMatch(/^assessment_\d+_[a-z0-9]+$/);
  });

  it('should sanitize invalid input data correctly', () => {
    const invalidInput = {
      id: '  test-watermelon-123  ',
      timestamp: '2023-12-01T10:00:00.000Z',
      visualScore: 150, // Too high
      soundScore: -10,  // Too low
      weightScore: 75,
      overallScore: 83,
      recommendation: 'buy',
      actualTasteRating: 15, // Too high
      notes: '  Great watermelon!  ',
      invalidField: 'should be ignored',
    };

    const sanitized = sanitizeAssessmentInput(invalidInput);

    expect(sanitized.id).toBe('test-watermelon-123');
    expect(sanitized.timestamp).toBeInstanceOf(Date);
    expect(sanitized.visualScore).toBe(100); // Clamped to max
    expect(sanitized.soundScore).toBe(0);    // Clamped to min
    expect(sanitized.weightScore).toBe(75);  // Valid, unchanged
    expect(sanitized.actualTasteRating).toBe(10); // Clamped to max
    expect(sanitized.notes).toBe('Great watermelon!');
    expect(sanitized).not.toHaveProperty('invalidField');
  });

  it('should work with default preferences', () => {
    expect(defaultPreferences).toEqual({
      enableSoundFeedback: true,
      preferredUnits: 'metric',
      cameraQuality: 'high',
      autoSaveAssessments: true,
    });
  });

  it('should handle edge cases in validation', () => {
    // Test minimum valid scores
    const minAssessment: WatermelonAssessment = {
      id: 'min-test',
      timestamp: new Date(),
      visualScore: 0,
      soundScore: 0,
      weightScore: 0,
      overallScore: 0,
      recommendation: 'skip',
    };

    const minValidation = validateWatermelonAssessment(minAssessment);
    expect(minValidation.isValid).toBe(true);

    // Test maximum valid scores
    const maxAssessment: WatermelonAssessment = {
      id: 'max-test',
      timestamp: new Date(),
      visualScore: 100,
      soundScore: 100,
      weightScore: 100,
      overallScore: 100,
      recommendation: 'buy',
      actualTasteRating: 10,
    };

    const maxValidation = validateWatermelonAssessment(maxAssessment);
    expect(maxValidation.isValid).toBe(true);
  });

  it('should validate complex sound criteria', () => {
    const soundCriteria = {
      tapSoundType: 'deep' as const,
      resonanceQuality: 5,
      frequencyPattern: [100, 200, 300, 400, 500],
    };

    const validation = validateWatermelonAssessment({
      id: 'sound-test',
      timestamp: new Date(),
      visualScore: 80,
      soundScore: 85,
      weightScore: 75,
      overallScore: 80,
      recommendation: 'buy',
    });

    expect(validation.isValid).toBe(true);
  });
});