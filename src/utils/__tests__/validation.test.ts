import { describe, it, expect } from 'vitest';
import {
  validateVisualCriteria,
  validateSoundCriteria,
  validateWeightCriteria,
  validateAssessmentCriteria,
  validateWatermelonAssessment,
  generateAssessmentId,
  sanitizeAssessmentInput,
} from '../validation';
import { VisualCriteria, SoundCriteria, WeightCriteria, AssessmentCriteria, WatermelonAssessment } from '../../types';

describe('validateVisualCriteria', () => {
  it('should validate correct visual criteria', () => {
    const validCriteria: VisualCriteria = {
      fieldSpotColor: 'yellow',
      stemCondition: 'dry',
      surfacePattern: 'uniform',
      shape: 'symmetrical',
      skinFirmness: 'firm',
    };

    const result = validateVisualCriteria(validCriteria);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject missing required fields', () => {
    const invalidCriteria = {};
    const result = validateVisualCriteria(invalidCriteria);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(5);
    expect(result.errors.map(e => e.field)).toEqual([
      'fieldSpotColor',
      'stemCondition',
      'surfacePattern',
      'shape',
      'skinFirmness'
    ]);
  });

  it('should reject invalid field values', () => {
    const invalidCriteria = {
      fieldSpotColor: 'purple' as any,
      stemCondition: 'fresh' as any,
      surfacePattern: 'spotted' as any,
      shape: 'triangular' as any,
      skinFirmness: 'mushy' as any,
    };

    const result = validateVisualCriteria(invalidCriteria);
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(5);
    expect(result.errors.every(e => e.message.includes('Invalid'))).toBe(true);
  });
});

describe('validateSoundCriteria', () => {
  it('should validate correct sound criteria', () => {
    const validCriteria: SoundCriteria = {
      tapSoundType: 'deep',
      resonanceQuality: 8,
      frequencyPattern: [100, 200, 300],
    };

    const result = validateSoundCriteria(validCriteria);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject invalid resonance quality', () => {
    const invalidCriteria = {
      tapSoundType: 'deep' as const,
      resonanceQuality: 15,
      frequencyPattern: [100, 200],
    };

    const result = validateSoundCriteria(invalidCriteria);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'resonanceQuality')).toBe(true);
  });

  it('should reject invalid frequency pattern', () => {
    const invalidCriteria = {
      tapSoundType: 'deep' as const,
      resonanceQuality: 5,
      frequencyPattern: [100, -50, 'invalid'] as any,
    };

    const result = validateSoundCriteria(invalidCriteria);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'frequencyPattern')).toBe(true);
  });
});

describe('validateWeightCriteria', () => {
  it('should validate correct weight criteria', () => {
    const validCriteria: WeightCriteria = {
      relativeWeight: 'heavy',
      comparisonCount: 3,
      sizeToWeightRatio: 1.5,
    };

    const result = validateWeightCriteria(validCriteria);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject negative comparison count', () => {
    const invalidCriteria = {
      relativeWeight: 'medium' as const,
      comparisonCount: -1,
      sizeToWeightRatio: 1.0,
    };

    const result = validateWeightCriteria(invalidCriteria);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'comparisonCount')).toBe(true);
  });

  it('should reject zero or negative size to weight ratio', () => {
    const invalidCriteria = {
      relativeWeight: 'light' as const,
      comparisonCount: 2,
      sizeToWeightRatio: 0,
    };

    const result = validateWeightCriteria(invalidCriteria);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'sizeToWeightRatio')).toBe(true);
  });
});

describe('validateAssessmentCriteria', () => {
  it('should validate complete assessment criteria', () => {
    const validCriteria: AssessmentCriteria = {
      visual: {
        fieldSpotColor: 'cream',
        stemCondition: 'dry',
        surfacePattern: 'uniform',
        shape: 'symmetrical',
        skinFirmness: 'firm',
      },
      sound: {
        tapSoundType: 'hollow',
        resonanceQuality: 7,
        frequencyPattern: [150, 250, 350],
      },
      weight: {
        relativeWeight: 'heavy',
        comparisonCount: 2,
        sizeToWeightRatio: 1.8,
      },
    };

    const result = validateAssessmentCriteria(validCriteria);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject missing criteria sections', () => {
    const invalidCriteria = {};
    const result = validateAssessmentCriteria(invalidCriteria);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(3);
    expect(result.errors.map(e => e.field)).toEqual(['visual', 'sound', 'weight']);
  });

  it('should propagate nested validation errors with proper field paths', () => {
    const invalidCriteria = {
      visual: { fieldSpotColor: 'invalid' as any },
      sound: { resonanceQuality: 15 },
      weight: { comparisonCount: -1 },
    };

    const result = validateAssessmentCriteria(invalidCriteria);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field.startsWith('visual.'))).toBe(true);
    expect(result.errors.some(e => e.field.startsWith('sound.'))).toBe(true);
    expect(result.errors.some(e => e.field.startsWith('weight.'))).toBe(true);
  });
});

describe('validateWatermelonAssessment', () => {
  it('should validate complete watermelon assessment', () => {
    const validAssessment: WatermelonAssessment = {
      id: 'test-123',
      timestamp: new Date(),
      visualScore: 85,
      soundScore: 90,
      weightScore: 75,
      overallScore: 83,
      recommendation: 'buy',
      actualTasteRating: 8,
      notes: 'Looks promising',
    };

    const result = validateWatermelonAssessment(validAssessment);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject invalid scores', () => {
    const invalidAssessment = {
      id: 'test-123',
      timestamp: new Date(),
      visualScore: 150,
      soundScore: -10,
      weightScore: 75,
      overallScore: 83,
      recommendation: 'buy' as const,
    };

    const result = validateWatermelonAssessment(invalidAssessment);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'visualScore')).toBe(true);
    expect(result.errors.some(e => e.field === 'soundScore')).toBe(true);
  });

  it('should reject invalid recommendation', () => {
    const invalidAssessment = {
      id: 'test-123',
      timestamp: new Date(),
      visualScore: 85,
      soundScore: 90,
      weightScore: 75,
      overallScore: 83,
      recommendation: 'maybe' as any,
    };

    const result = validateWatermelonAssessment(invalidAssessment);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'recommendation')).toBe(true);
  });

  it('should validate optional fields when present', () => {
    const assessmentWithOptionals = {
      id: 'test-123',
      timestamp: new Date(),
      visualScore: 85,
      soundScore: 90,
      weightScore: 75,
      overallScore: 83,
      recommendation: 'buy' as const,
      actualTasteRating: 15, // Invalid
    };

    const result = validateWatermelonAssessment(assessmentWithOptionals);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.field === 'actualTasteRating')).toBe(true);
  });
});

describe('generateAssessmentId', () => {
  it('should generate unique IDs', () => {
    const id1 = generateAssessmentId();
    const id2 = generateAssessmentId();
    
    expect(id1).not.toBe(id2);
    expect(id1).toMatch(/^assessment_\d+_[a-z0-9]+$/);
    expect(id2).toMatch(/^assessment_\d+_[a-z0-9]+$/);
  });
});

describe('sanitizeAssessmentInput', () => {
  it('should sanitize and clamp numeric values', () => {
    const input = {
      id: '  test-123  ',
      visualScore: 150,
      soundScore: -10,
      weightScore: 75,
      overallScore: 83,
      recommendation: 'buy',
      actualTasteRating: 15,
      notes: '  Some notes  ',
    };

    const result = sanitizeAssessmentInput(input);
    
    expect(result.id).toBe('test-123');
    expect(result.visualScore).toBe(100);
    expect(result.soundScore).toBe(0);
    expect(result.actualTasteRating).toBe(10);
    expect(result.notes).toBe('Some notes');
  });

  it('should ignore invalid fields', () => {
    const input = {
      invalidField: 'should be ignored',
      recommendation: 'invalid-recommendation',
      visualScore: 'not-a-number',
    };

    const result = sanitizeAssessmentInput(input);
    
    expect(result).not.toHaveProperty('invalidField');
    expect(result).not.toHaveProperty('recommendation');
    expect(result).not.toHaveProperty('visualScore');
  });

  it('should handle timestamp conversion', () => {
    const dateString = '2023-12-01T10:00:00.000Z';
    const input = {
      timestamp: dateString,
    };

    const result = sanitizeAssessmentInput(input);
    expect(result.timestamp).toBeInstanceOf(Date);
    expect(result.timestamp?.toISOString()).toBe(dateString);
  });
});