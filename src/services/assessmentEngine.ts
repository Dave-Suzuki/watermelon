import { 
  AssessmentCriteria, 
  AssessmentResult, 
  VisualCriteria, 
  SoundCriteria, 
  WeightCriteria 
} from '../types';

export class AssessmentEngine {
  /**
   * Evaluates a watermelon based on visual, sound, and weight criteria
   */
  evaluateWatermelon(criteria: AssessmentCriteria): AssessmentResult {
    const visualScore = this.calculateVisualScore(criteria.visual);
    const soundScore = this.calculateSoundScore(criteria.sound);
    const weightScore = this.calculateWeightScore(criteria.weight);
    
    const overallScore = this.calculateOverallScore(visualScore, soundScore, weightScore);
    const recommendation = this.generateRecommendation(overallScore);
    const explanation = this.generateExplanation(overallScore, visualScore, soundScore, weightScore);
    
    return {
      score: overallScore,
      recommendation,
      explanation
    };
  }

  /**
   * Calculates visual assessment score based on visual criteria
   */
  public calculateVisualScore(visual: VisualCriteria): number {
    let score = 0;
    
    // Field spot color scoring (30% of visual score)
    switch (visual.fieldSpotColor) {
      case 'yellow':
        score += 30;
        break;
      case 'cream':
        score += 20;
        break;
      case 'white':
        score += 10;
        break;
    }
    
    // Stem condition scoring (25% of visual score)
    switch (visual.stemCondition) {
      case 'dry':
        score += 25;
        break;
      case 'green':
        score += 10;
        break;
      case 'missing':
        score += 15;
        break;
    }
    
    // Surface pattern scoring (20% of visual score)
    switch (visual.surfacePattern) {
      case 'uniform':
        score += 20;
        break;
      case 'irregular':
        score += 10;
        break;
    }
    
    // Shape scoring (15% of visual score)
    switch (visual.shape) {
      case 'symmetrical':
        score += 15;
        break;
      case 'irregular':
        score += 5;
        break;
    }
    
    // Skin firmness scoring (10% of visual score)
    switch (visual.skinFirmness) {
      case 'firm':
        score += 10;
        break;
      case 'soft':
        score += 5;
        break;
    }
    
    return Math.min(score, 100);
  }

  /**
   * Calculates sound assessment score based on sound criteria
   */
  public calculateSoundScore(sound: SoundCriteria): number {
    let score = 0;
    
    // Tap sound type scoring (60% of sound score)
    switch (sound.tapSoundType) {
      case 'deep':
        score += 60;
        break;
      case 'hollow':
        score += 50;
        break;
      case 'flat':
        score += 20;
        break;
    }
    
    // Resonance quality scoring (40% of sound score)
    score += (sound.resonanceQuality / 10) * 40;
    
    return Math.min(score, 100);
  }

  /**
   * Calculates weight assessment score based on weight criteria
   */
  public calculateWeightScore(weight: WeightCriteria): number {
    let score = 0;
    
    // Relative weight scoring (70% of weight score)
    switch (weight.relativeWeight) {
      case 'heavy':
        score += 70;
        break;
      case 'medium':
        score += 50;
        break;
      case 'light':
        score += 20;
        break;
    }
    
    // Size to weight ratio scoring (30% of weight score)
    const ratioScore = Math.min(weight.sizeToWeightRatio * 30, 30);
    score += ratioScore;
    
    return Math.min(score, 100);
  }

  /**
   * Calculates overall score with weighted averages
   */
  private calculateOverallScore(visual: number, sound: number, weight: number): number {
    // Weighted scoring: Visual 40%, Sound 35%, Weight 25%
    const weightedScore = (visual * 0.4) + (sound * 0.35) + (weight * 0.25);
    return Math.round(weightedScore);
  }

  /**
   * Generates recommendation based on overall score
   */
  private generateRecommendation(score: number): 'buy' | 'skip' | 'uncertain' {
    if (score >= 80) {
      return 'buy';
    } else if (score < 60) {
      return 'skip';
    } else {
      return 'uncertain';
    }
  }

  /**
   * Generates detailed explanation of the assessment
   */
  private generateExplanation(
    overall: number, 
    visual: number, 
    sound: number, 
    weight: number
  ): string {
    const explanations: string[] = [];
    
    if (overall >= 80) {
      explanations.push("This watermelon shows excellent indicators of ripeness and sweetness.");
    } else if (overall >= 60) {
      explanations.push("This watermelon shows mixed indicators. Consider your preferences.");
    } else {
      explanations.push("This watermelon shows poor indicators of ripeness. Consider looking for another.");
    }
    
    // Visual assessment feedback
    if (visual >= 80) {
      explanations.push("Visual indicators are excellent.");
    } else if (visual >= 60) {
      explanations.push("Visual indicators are acceptable but could be better.");
    } else {
      explanations.push("Visual indicators suggest the watermelon may not be fully ripe.");
    }
    
    // Sound assessment feedback
    if (sound >= 80) {
      explanations.push("Sound test indicates good ripeness.");
    } else if (sound >= 60) {
      explanations.push("Sound test shows moderate ripeness indicators.");
    } else {
      explanations.push("Sound test suggests the watermelon may be underripe or overripe.");
    }
    
    // Weight assessment feedback
    if (weight >= 80) {
      explanations.push("Weight comparison indicates good water content.");
    } else if (weight >= 60) {
      explanations.push("Weight is acceptable for the size.");
    } else {
      explanations.push("Weight seems low for the size, which may indicate less water content.");
    }
    
    return explanations.join(" ");
  }
}