import { describe, it, expect } from 'vitest';
import { AssessmentEngine } from '../assessmentEngine';
import { AssessmentCriteria, VisualCriteria, SoundCriteria, WeightCriteria } from '../../types';

describe('AssessmentEngine', () => {
  let engine: AssessmentEngine;

  beforeEach(() => {
    engine = new AssessmentEngine();
  });

  describe('calculateVisualScore', () => {
    it('should calculate perfect visual score', () => {
      const visual: VisualCriteria = {
        fieldSpotColor: 'yellow',
        stemCondition: 'dry',
        surfacePattern: 'uniform',
        shape: 'symmetrical',
        skinFirmness: 'firm'
      };

      const score = engine.calculateVisualScore(visual);
      expect(score).toBe(100);
    });

    it('should calculate poor visual score', () => {
      const visual: VisualCriteria = {
        fieldSpotColor: 'white',
        stemCondition: 'green',
        surfacePattern: 'irregular',
        shape: 'irregular',
        skinFirmness: 'soft'
      };

      const score = engine.calculateVisualScore(visual);
      expect(score).toBe(40); // 10 + 10 + 10 + 5 + 5
    });

    it('should handle mixed visual indicators', () => {
      const visual: VisualCriteria = {
        fieldSpotColor: 'cream',
        stemCondition: 'dry',
        surfacePattern: 'uniform',
        shape: 'symmetrical',
        skinFirmness: 'firm'
      };

      const score = engine.calculateVisualScore(visual);
      expect(score).toBe(90); // 20 + 25 + 20 + 15 + 10
    });
  });

  describe('calculateSoundScore', () => {
    it('should calculate perfect sound score', () => {
      const sound: SoundCriteria = {
        tapSoundType: 'deep',
        resonanceQuality: 10,
        frequencyPattern: [80, 120, 160, 200]
      };

      const score = engine.calculateSoundScore(sound);
      expect(score).toBe(100);
    });

    it('should calculate poor sound score', () => {
      const sound: SoundCriteria = {
        tapSoundType: 'flat',
        resonanceQuality: 1,
        frequencyPattern: [300, 500, 700, 900]
      };

      const score = engine.calculateSoundScore(sound);
      expect(score).toBe(24); // 20 + 4
    });

    it('should handle hollow sound with good resonance', () => {
      const sound: SoundCriteria = {
        tapSoundType: 'hollow',
        resonanceQuality: 8,
        frequencyPattern: [150, 250, 350, 450]
      };

      const score = engine.calculateSoundScore(sound);
      expect(score).toBe(82); // 50 + 32
    });
  });

  describe('calculateWeightScore', () => {
    it('should calculate perfect weight score', () => {
      const weight: WeightCriteria = {
        relativeWeight: 'heavy',
        comparisonCount: 3,
        sizeToWeightRatio: 1.0
      };

      const score = engine.calculateWeightScore(weight);
      expect(score).toBe(100);
    });

    it('should calculate poor weight score', () => {
      const weight: WeightCriteria = {
        relativeWeight: 'light',
        comparisonCount: 1,
        sizeToWeightRatio: 0.2
      };

      const score = engine.calculateWeightScore(weight);
      expect(score).toBe(26); // 20 + 6
    });

    it('should handle medium weight', () => {
      const weight: WeightCriteria = {
        relativeWeight: 'medium',
        comparisonCount: 2,
        sizeToWeightRatio: 0.7
      };

      const score = engine.calculateWeightScore(weight);
      expect(score).toBe(71); // 50 + 21
    });
  });

  describe('evaluateWatermelon', () => {
    it('should recommend buying excellent watermelon', () => {
      const criteria: AssessmentCriteria = {
        visual: {
          fieldSpotColor: 'yellow',
          stemCondition: 'dry',
          surfacePattern: 'uniform',
          shape: 'symmetrical',
          skinFirmness: 'firm'
        },
        sound: {
          tapSoundType: 'deep',
          resonanceQuality: 9,
          frequencyPattern: [80, 120, 160, 200]
        },
        weight: {
          relativeWeight: 'heavy',
          comparisonCount: 3,
          sizeToWeightRatio: 0.9
        }
      };

      const result = engine.evaluateWatermelon(criteria);
      
      expect(result.score).toBeGreaterThanOrEqual(80);
      expect(result.recommendation).toBe('buy');
      expect(result.explanation).toContain('excellent indicators');
    });

    it('should recommend skipping poor watermelon', () => {
      const criteria: AssessmentCriteria = {
        visual: {
          fieldSpotColor: 'white',
          stemCondition: 'green',
          surfacePattern: 'irregular',
          shape: 'irregular',
          skinFirmness: 'soft'
        },
        sound: {
          tapSoundType: 'flat',
          resonanceQuality: 2,
          frequencyPattern: [300, 500, 700, 900]
        },
        weight: {
          relativeWeight: 'light',
          comparisonCount: 1,
          sizeToWeightRatio: 0.3
        }
      };

      const result = engine.evaluateWatermelon(criteria);
      
      expect(result.score).toBeLessThan(60);
      expect(result.recommendation).toBe('skip');
      expect(result.explanation).toContain('poor indicators');
    });

    it('should be uncertain about mixed indicators', () => {
      const criteria: AssessmentCriteria = {
        visual: {
          fieldSpotColor: 'cream',
          stemCondition: 'dry',
          surfacePattern: 'uniform',
          shape: 'irregular',
          skinFirmness: 'firm'
        },
        sound: {
          tapSoundType: 'hollow',
          resonanceQuality: 6,
          frequencyPattern: [150, 250, 350, 450]
        },
        weight: {
          relativeWeight: 'medium',
          comparisonCount: 2,
          sizeToWeightRatio: 0.6
        }
      };

      const result = engine.evaluateWatermelon(criteria);
      
      expect(result.score).toBeGreaterThanOrEqual(60);
      expect(result.score).toBeLessThan(80);
      expect(result.recommendation).toBe('uncertain');
      expect(result.explanation).toContain('mixed indicators');
    });

    it('should apply correct weighting to scores', () => {
      // Test with perfect visual, poor sound and weight
      const criteria: AssessmentCriteria = {
        visual: {
          fieldSpotColor: 'yellow',
          stemCondition: 'dry',
          surfacePattern: 'uniform',
          shape: 'symmetrical',
          skinFirmness: 'firm'
        },
        sound: {
          tapSoundType: 'flat',
          resonanceQuality: 1,
          frequencyPattern: [300, 500, 700, 900]
        },
        weight: {
          relativeWeight: 'light',
          comparisonCount: 1,
          sizeToWeightRatio: 0.2
        }
      };

      const result = engine.evaluateWatermelon(criteria);
      
      // Visual: 100 * 0.4 = 40
      // Sound: ~24 * 0.35 = ~8.4
      // Weight: ~26 * 0.25 = ~6.5
      // Total: ~55
      expect(result.score).toBeCloseTo(55, 0);
    });
  });
});