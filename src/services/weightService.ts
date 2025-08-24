import { WeightAnalysisResult, WatermelonWeightRanking, MotionData, WeightDetectionConfig } from '../types/weight';

export class WeightService {
  private motionData: MotionData[] = [];
  private isDetecting = false;
  private detectionStartTime = 0;
  private watermelonCounter = 0;
  private comparedWatermelons: WatermelonWeightRanking[] = [];
  
  private readonly config: WeightDetectionConfig = {
    detectionDuration: 5000, // 5 seconds
    motionThreshold: 2.0, // m/s²
    stabilityThreshold: 0.5, // m/s²
    samplingRate: 100 // 10 samples per second
  };

  async requestMotionPermission(): Promise<boolean> {
    try {
      // Check if DeviceMotionEvent is available
      if (!window.DeviceMotionEvent) {
        return false;
      }

      // For iOS 13+ we need to request permission
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        const permission = await (DeviceMotionEvent as any).requestPermission();
        return permission === 'granted';
      }

      // For other devices, assume permission is granted if API is available
      return true;
    } catch (error) {
      console.error('Motion permission request failed:', error);
      return false;
    }
  }

  startWeightDetection(): Promise<WatermelonWeightRanking> {
    return new Promise((resolve, reject) => {
      if (this.isDetecting) {
        reject(new Error('Weight detection already in progress'));
        return;
      }

      if (!window.DeviceMotionEvent) {
        reject(new Error('Device motion not supported'));
        return;
      }

      this.isDetecting = true;
      this.motionData = [];
      this.detectionStartTime = Date.now();
      this.watermelonCounter++;

      const handleMotion = (event: DeviceMotionEvent) => {
        if (!this.isDetecting) return;

        const acceleration = event.acceleration;
        if (!acceleration) return;

        const timestamp = Date.now();
        const magnitude = Math.sqrt(
          (acceleration.x || 0) ** 2 + 
          (acceleration.y || 0) ** 2 + 
          (acceleration.z || 0) ** 2
        );

        this.motionData.push({
          acceleration: {
            x: acceleration.x || 0,
            y: acceleration.y || 0,
            z: acceleration.z || 0
          },
          timestamp,
          magnitude
        });

        // Check if detection duration is complete
        if (timestamp - this.detectionStartTime >= this.config.detectionDuration) {
          this.stopWeightDetection();
          window.removeEventListener('devicemotion', handleMotion);
          
          const result = this.analyzeMotionData();
          resolve(result);
        }
      };

      window.addEventListener('devicemotion', handleMotion);

      // Fallback timeout
      setTimeout(() => {
        if (this.isDetecting) {
          this.stopWeightDetection();
          window.removeEventListener('devicemotion', handleMotion);
          
          if (this.motionData.length === 0) {
            reject(new Error('No motion data detected'));
          } else {
            const result = this.analyzeMotionData();
            resolve(result);
          }
        }
      }, this.config.detectionDuration + 1000);
    });
  }

  stopWeightDetection(): void {
    this.isDetecting = false;
  }

  private analyzeMotionData(): WatermelonWeightRanking {
    if (this.motionData.length === 0) {
      throw new Error('No motion data to analyze');
    }

    // Calculate average motion magnitude during lifting
    const liftingMotions = this.motionData.filter(data => 
      data.magnitude > this.config.motionThreshold
    );

    // Calculate stability periods (less motion = heavier watermelon)
    const stableMotions = this.motionData.filter(data => 
      data.magnitude < this.config.stabilityThreshold
    );

    // Weight estimation based on motion patterns
    const avgLiftingMagnitude = liftingMotions.length > 0 
      ? liftingMotions.reduce((sum, data) => sum + data.magnitude, 0) / liftingMotions.length
      : 0;

    const stabilityRatio = stableMotions.length / this.motionData.length;

    // Higher stability ratio and lower lifting magnitude = heavier watermelon
    const relativeWeight = this.calculateRelativeWeight(avgLiftingMagnitude, stabilityRatio);
    const estimatedSize = this.estimateSize(relativeWeight);

    const ranking: WatermelonWeightRanking = {
      id: `watermelon-${this.watermelonCounter}`,
      timestamp: new Date(),
      relativeWeight,
      estimatedSize,
      rank: 0 // Will be calculated when comparing
    };

    this.comparedWatermelons.push(ranking);
    this.updateRankings();

    return ranking;
  }

  private calculateRelativeWeight(avgMagnitude: number, stabilityRatio: number): number {
    // Normalize values and combine into weight score
    // Lower magnitude + higher stability = higher weight
    const magnitudeScore = Math.max(0, 10 - avgMagnitude); // Invert magnitude
    const stabilityScore = stabilityRatio * 10;
    
    return Math.min(10, (magnitudeScore + stabilityScore) / 2);
  }

  private estimateSize(relativeWeight: number): 'small' | 'medium' | 'large' {
    if (relativeWeight < 3) return 'small';
    if (relativeWeight < 7) return 'medium';
    return 'large';
  }

  private updateRankings(): void {
    // Sort by relative weight (heaviest first)
    this.comparedWatermelons.sort((a, b) => b.relativeWeight - a.relativeWeight);
    
    // Update ranks
    this.comparedWatermelons.forEach((watermelon, index) => {
      watermelon.rank = index + 1;
    });
  }

  analyzeWeightComparison(): WeightAnalysisResult {
    if (this.comparedWatermelons.length === 0) {
      throw new Error('No watermelons to compare');
    }

    const latestWatermelon = this.comparedWatermelons[this.comparedWatermelons.length - 1];
    const avgWeight = this.comparedWatermelons.reduce((sum, w) => sum + w.relativeWeight, 0) / this.comparedWatermelons.length;
    
    // Determine relative weight category
    let relativeWeight: 'heavy' | 'medium' | 'light';
    if (latestWatermelon.relativeWeight > avgWeight + 1) {
      relativeWeight = 'heavy';
    } else if (latestWatermelon.relativeWeight < avgWeight - 1) {
      relativeWeight = 'light';
    } else {
      relativeWeight = 'medium';
    }

    // Calculate score based on weight and ranking
    const rankScore = Math.max(0, 100 - (latestWatermelon.rank - 1) * 20);
    const weightScore = (latestWatermelon.relativeWeight / 10) * 100;
    const finalScore = (rankScore + weightScore) / 2;

    // Calculate confidence based on number of comparisons
    const confidence = Math.min(1, this.comparedWatermelons.length / 3);

    const recommendation = this.generateRecommendation(
      latestWatermelon.rank, 
      relativeWeight, 
      this.comparedWatermelons.length
    );

    return {
      relativeWeight,
      comparisonCount: this.comparedWatermelons.length,
      sizeToWeightRatio: latestWatermelon.relativeWeight / this.getSizeMultiplier(latestWatermelon.estimatedSize),
      score: Math.round(finalScore),
      confidence,
      recommendation,
      rankings: [...this.comparedWatermelons]
    };
  }

  private getSizeMultiplier(size: 'small' | 'medium' | 'large'): number {
    switch (size) {
      case 'small': return 1;
      case 'medium': return 1.5;
      case 'large': return 2;
    }
  }

  private generateRecommendation(rank: number, weight: string, totalCount: number): string {
    if (totalCount === 1) {
      return `This watermelon feels ${weight}. Try comparing with other watermelons to get a better assessment.`;
    }

    if (rank === 1) {
      return `Excellent! This is the heaviest watermelon you've tested (rank #${rank} of ${totalCount}). Heavier watermelons typically have more water content and better sweetness.`;
    } else if (rank <= Math.ceil(totalCount / 2)) {
      return `Good choice! This watermelon ranks #${rank} of ${totalCount} in weight. It should have good water content.`;
    } else {
      return `This watermelon ranks #${rank} of ${totalCount} in weight. Consider looking for a heavier option if available.`;
    }
  }

  // Manual weight comparison for devices without motion sensors
  addManualWeightComparison(weight: 'light' | 'medium' | 'heavy'): WatermelonWeightRanking {
    this.watermelonCounter++;
    
    const relativeWeightValue = weight === 'light' ? 3 : weight === 'medium' ? 6 : 9;
    
    const ranking: WatermelonWeightRanking = {
      id: `watermelon-${this.watermelonCounter}`,
      timestamp: new Date(),
      relativeWeight: relativeWeightValue,
      estimatedSize: weight === 'light' ? 'small' : weight === 'medium' ? 'medium' : 'large',
      rank: 0
    };

    this.comparedWatermelons.push(ranking);
    this.updateRankings();

    return ranking;
  }

  getComparedWatermelons(): WatermelonWeightRanking[] {
    return [...this.comparedWatermelons];
  }

  clearComparisons(): void {
    this.comparedWatermelons = [];
    this.watermelonCounter = 0;
  }

  // Get current motion data for real-time feedback
  getCurrentMotionMagnitude(): number {
    if (this.motionData.length === 0) return 0;
    
    const recentData = this.motionData.slice(-5); // Last 5 samples
    return recentData.reduce((sum, data) => sum + data.magnitude, 0) / recentData.length;
  }
}

export const weightService = new WeightService();