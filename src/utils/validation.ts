import { WatermelonAssessment, AssessmentCriteria, VisualCriteria, SoundCriteria, WeightCriteria } from '../types';

// Validation error type
export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Visual criteria validation
export function validateVisualCriteria(visual: Partial<VisualCriteria>): ValidationResult {
  const errors: ValidationError[] = [];

  if (!visual.fieldSpotColor) {
    errors.push({ field: 'fieldSpotColor', message: 'Field spot color is required' });
  } else if (!['yellow', 'white', 'cream'].includes(visual.fieldSpotColor)) {
    errors.push({ field: 'fieldSpotColor', message: 'Invalid field spot color' });
  }

  if (!visual.stemCondition) {
    errors.push({ field: 'stemCondition', message: 'Stem condition is required' });
  } else if (!['dry', 'green', 'missing'].includes(visual.stemCondition)) {
    errors.push({ field: 'stemCondition', message: 'Invalid stem condition' });
  }

  if (!visual.surfacePattern) {
    errors.push({ field: 'surfacePattern', message: 'Surface pattern is required' });
  } else if (!['uniform', 'irregular'].includes(visual.surfacePattern)) {
    errors.push({ field: 'surfacePattern', message: 'Invalid surface pattern' });
  }

  if (!visual.shape) {
    errors.push({ field: 'shape', message: 'Shape is required' });
  } else if (!['symmetrical', 'irregular'].includes(visual.shape)) {
    errors.push({ field: 'shape', message: 'Invalid shape' });
  }

  if (!visual.skinFirmness) {
    errors.push({ field: 'skinFirmness', message: 'Skin firmness is required' });
  } else if (!['firm', 'soft'].includes(visual.skinFirmness)) {
    errors.push({ field: 'skinFirmness', message: 'Invalid skin firmness' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Sound criteria validation
export function validateSoundCriteria(sound: Partial<SoundCriteria>): ValidationResult {
  const errors: ValidationError[] = [];

  if (!sound.tapSoundType) {
    errors.push({ field: 'tapSoundType', message: 'Tap sound type is required' });
  } else if (!['deep', 'hollow', 'flat'].includes(sound.tapSoundType)) {
    errors.push({ field: 'tapSoundType', message: 'Invalid tap sound type' });
  }

  if (sound.resonanceQuality === undefined || sound.resonanceQuality === null) {
    errors.push({ field: 'resonanceQuality', message: 'Resonance quality is required' });
  } else if (sound.resonanceQuality < 1 || sound.resonanceQuality > 10) {
    errors.push({ field: 'resonanceQuality', message: 'Resonance quality must be between 1 and 10' });
  }

  if (!sound.frequencyPattern || !Array.isArray(sound.frequencyPattern)) {
    errors.push({ field: 'frequencyPattern', message: 'Frequency pattern is required and must be an array' });
  } else if (sound.frequencyPattern.some(freq => typeof freq !== 'number' || freq < 0)) {
    errors.push({ field: 'frequencyPattern', message: 'Frequency pattern must contain only positive numbers' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Weight criteria validation
export function validateWeightCriteria(weight: Partial<WeightCriteria>): ValidationResult {
  const errors: ValidationError[] = [];

  if (!weight.relativeWeight) {
    errors.push({ field: 'relativeWeight', message: 'Relative weight is required' });
  } else if (!['heavy', 'medium', 'light'].includes(weight.relativeWeight)) {
    errors.push({ field: 'relativeWeight', message: 'Invalid relative weight' });
  }

  if (weight.comparisonCount === undefined || weight.comparisonCount === null) {
    errors.push({ field: 'comparisonCount', message: 'Comparison count is required' });
  } else if (weight.comparisonCount < 0) {
    errors.push({ field: 'comparisonCount', message: 'Comparison count must be non-negative' });
  }

  if (weight.sizeToWeightRatio === undefined || weight.sizeToWeightRatio === null) {
    errors.push({ field: 'sizeToWeightRatio', message: 'Size to weight ratio is required' });
  } else if (weight.sizeToWeightRatio <= 0) {
    errors.push({ field: 'sizeToWeightRatio', message: 'Size to weight ratio must be positive' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Assessment criteria validation
export function validateAssessmentCriteria(criteria: Partial<AssessmentCriteria>): ValidationResult {
  const errors: ValidationError[] = [];

  if (!criteria.visual) {
    errors.push({ field: 'visual', message: 'Visual criteria is required' });
  } else {
    const visualValidation = validateVisualCriteria(criteria.visual);
    errors.push(...visualValidation.errors.map(err => ({ ...err, field: `visual.${err.field}` })));
  }

  if (!criteria.sound) {
    errors.push({ field: 'sound', message: 'Sound criteria is required' });
  } else {
    const soundValidation = validateSoundCriteria(criteria.sound);
    errors.push(...soundValidation.errors.map(err => ({ ...err, field: `sound.${err.field}` })));
  }

  if (!criteria.weight) {
    errors.push({ field: 'weight', message: 'Weight criteria is required' });
  } else {
    const weightValidation = validateWeightCriteria(criteria.weight);
    errors.push(...weightValidation.errors.map(err => ({ ...err, field: `weight.${err.field}` })));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Watermelon assessment validation
export function validateWatermelonAssessment(assessment: Partial<WatermelonAssessment>): ValidationResult {
  const errors: ValidationError[] = [];

  if (!assessment.id || typeof assessment.id !== 'string' || assessment.id.trim() === '') {
    errors.push({ field: 'id', message: 'Assessment ID is required and must be a non-empty string' });
  }

  if (!assessment.timestamp || !(assessment.timestamp instanceof Date)) {
    errors.push({ field: 'timestamp', message: 'Timestamp is required and must be a valid Date' });
  }

  if (assessment.visualScore === undefined || assessment.visualScore === null) {
    errors.push({ field: 'visualScore', message: 'Visual score is required' });
  } else if (assessment.visualScore < 0 || assessment.visualScore > 100) {
    errors.push({ field: 'visualScore', message: 'Visual score must be between 0 and 100' });
  }

  if (assessment.soundScore === undefined || assessment.soundScore === null) {
    errors.push({ field: 'soundScore', message: 'Sound score is required' });
  } else if (assessment.soundScore < 0 || assessment.soundScore > 100) {
    errors.push({ field: 'soundScore', message: 'Sound score must be between 0 and 100' });
  }

  if (assessment.weightScore === undefined || assessment.weightScore === null) {
    errors.push({ field: 'weightScore', message: 'Weight score is required' });
  } else if (assessment.weightScore < 0 || assessment.weightScore > 100) {
    errors.push({ field: 'weightScore', message: 'Weight score must be between 0 and 100' });
  }

  if (assessment.overallScore === undefined || assessment.overallScore === null) {
    errors.push({ field: 'overallScore', message: 'Overall score is required' });
  } else if (assessment.overallScore < 0 || assessment.overallScore > 100) {
    errors.push({ field: 'overallScore', message: 'Overall score must be between 0 and 100' });
  }

  if (!assessment.recommendation) {
    errors.push({ field: 'recommendation', message: 'Recommendation is required' });
  } else if (!['buy', 'skip', 'uncertain'].includes(assessment.recommendation)) {
    errors.push({ field: 'recommendation', message: 'Invalid recommendation value' });
  }

  if (assessment.actualTasteRating !== undefined && assessment.actualTasteRating !== null) {
    if (assessment.actualTasteRating < 1 || assessment.actualTasteRating > 10) {
      errors.push({ field: 'actualTasteRating', message: 'Actual taste rating must be between 1 and 10' });
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Utility function to generate unique IDs
export function generateAssessmentId(): string {
  return `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Generic utility function to generate unique IDs
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Utility function to validate and sanitize input data
export function sanitizeAssessmentInput(input: any): Partial<WatermelonAssessment> {
  const sanitized: Partial<WatermelonAssessment> = {};

  if (typeof input.id === 'string') sanitized.id = input.id.trim();
  if (input.timestamp) sanitized.timestamp = new Date(input.timestamp);
  if (typeof input.visualScore === 'number') sanitized.visualScore = Math.max(0, Math.min(100, input.visualScore));
  if (typeof input.soundScore === 'number') sanitized.soundScore = Math.max(0, Math.min(100, input.soundScore));
  if (typeof input.weightScore === 'number') sanitized.weightScore = Math.max(0, Math.min(100, input.weightScore));
  if (typeof input.overallScore === 'number') sanitized.overallScore = Math.max(0, Math.min(100, input.overallScore));
  if (['buy', 'skip', 'uncertain'].includes(input.recommendation)) sanitized.recommendation = input.recommendation;
  if (typeof input.actualTasteRating === 'number') sanitized.actualTasteRating = Math.max(1, Math.min(10, input.actualTasteRating));
  if (typeof input.notes === 'string') sanitized.notes = input.notes.trim();

  return sanitized;
}