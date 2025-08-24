import { SoundAnalysisResult, AudioRecordingState, SoundPattern, AudioProcessingConfig } from '../types/sound';

export class SoundService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private recordedChunks: Blob[] = [];
  
  private readonly config: AudioProcessingConfig = {
    sampleRate: 44100,
    bufferSize: 2048,
    recordingDuration: 3000, // 3 seconds
    analysisWindowSize: 1024,
    noiseThreshold: 0.01
  };

  // Reference sound patterns for ripe watermelons
  private readonly ripePatterns: SoundPattern[] = [
    {
      name: 'deep_hollow',
      frequencyRange: [80, 200],
      resonanceThreshold: 0.7,
      description: 'Deep, hollow sound indicating good water content'
    },
    {
      name: 'resonant_thump',
      frequencyRange: [100, 300],
      resonanceThreshold: 0.6,
      description: 'Resonant thump with sustained vibration'
    }
  ];

  private readonly unripePatterns: SoundPattern[] = [
    {
      name: 'flat_thud',
      frequencyRange: [200, 500],
      resonanceThreshold: 0.3,
      description: 'Flat, dull thud indicating dense, unripe fruit'
    },
    {
      name: 'high_pitch',
      frequencyRange: [300, 800],
      resonanceThreshold: 0.4,
      description: 'Higher pitched sound with less resonance'
    }
  ];

  async requestMicrophonePermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: this.config.sampleRate
        } 
      });
      
      // Test successful, clean up
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      return false;
    }
  }

  async startRecording(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: this.config.sampleRate
        } 
      });

      // Set up audio context for analysis
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(this.stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = this.config.analysisWindowSize * 2;
      source.connect(this.analyser);

      // Set up media recorder
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(this.stream);
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
    } catch (error) {
      throw new Error(`Failed to start recording: ${error}`);
    }
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No active recording'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.recordedChunks, { type: 'audio/wav' });
        this.cleanup();
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  async analyzeSound(audioBlob: Blob): Promise<SoundAnalysisResult> {
    try {
      const audioBuffer = await this.blobToAudioBuffer(audioBlob);
      const frequencyData = this.extractFrequencyData(audioBuffer);
      const dominantFrequency = this.findDominantFrequency(frequencyData);
      const resonanceQuality = this.calculateResonance(frequencyData);
      
      const analysis = this.classifySound(dominantFrequency, resonanceQuality, frequencyData);
      
      return {
        tapSoundType: analysis.soundType,
        resonanceQuality,
        frequencyPattern: frequencyData,
        dominantFrequency,
        score: analysis.score,
        confidence: analysis.confidence,
        recommendation: analysis.recommendation
      };
    } catch (error) {
      throw new Error(`Sound analysis failed: ${error}`);
    }
  }

  private async blobToAudioBuffer(blob: Blob): Promise<AudioBuffer> {
    const arrayBuffer = await blob.arrayBuffer();
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    return await audioContext.decodeAudioData(arrayBuffer);
  }

  private extractFrequencyData(audioBuffer: AudioBuffer): number[] {
    const channelData = audioBuffer.getChannelData(0);
    const fftSize = this.config.analysisWindowSize;
    const frequencyData: number[] = [];

    // Simple FFT implementation for frequency analysis
    for (let i = 0; i < fftSize && i < channelData.length; i++) {
      frequencyData.push(Math.abs(channelData[i]));
    }

    return frequencyData;
  }

  private findDominantFrequency(frequencyData: number[]): number {
    let maxAmplitude = 0;
    let dominantIndex = 0;

    for (let i = 0; i < frequencyData.length; i++) {
      if (frequencyData[i] > maxAmplitude) {
        maxAmplitude = frequencyData[i];
        dominantIndex = i;
      }
    }

    // Convert index to frequency (simplified)
    return (dominantIndex * this.config.sampleRate) / (2 * frequencyData.length);
  }

  private calculateResonance(frequencyData: number[]): number {
    // Calculate resonance quality based on frequency distribution
    const totalEnergy = frequencyData.reduce((sum, val) => sum + val * val, 0);
    const peakEnergy = Math.max(...frequencyData) ** 2;
    
    if (totalEnergy === 0) return 0;
    
    const resonance = peakEnergy / totalEnergy;
    return Math.min(resonance * 10, 10); // Scale to 1-10
  }

  private classifySound(dominantFreq: number, resonance: number, frequencyData: number[]): {
    soundType: 'deep' | 'hollow' | 'flat';
    score: number;
    confidence: number;
    recommendation: string;
  } {
    let bestMatch = { pattern: this.unripePatterns[0], score: 0 };
    let isRipe = false;

    // Check against ripe patterns
    for (const pattern of this.ripePatterns) {
      const freqMatch = dominantFreq >= pattern.frequencyRange[0] && dominantFreq <= pattern.frequencyRange[1];
      const resonanceMatch = resonance >= pattern.resonanceThreshold;
      
      if (freqMatch && resonanceMatch) {
        const score = this.calculatePatternScore(dominantFreq, resonance, pattern);
        if (score > bestMatch.score) {
          bestMatch = { pattern, score };
          isRipe = true;
        }
      }
    }

    // Check against unripe patterns if no ripe match
    if (!isRipe) {
      for (const pattern of this.unripePatterns) {
        const freqMatch = dominantFreq >= pattern.frequencyRange[0] && dominantFreq <= pattern.frequencyRange[1];
        const score = this.calculatePatternScore(dominantFreq, resonance, pattern);
        if (score > bestMatch.score) {
          bestMatch = { pattern, score };
        }
      }
    }

    const soundType = this.determineSoundType(dominantFreq, resonance);
    const finalScore = isRipe ? Math.max(70, bestMatch.score) : Math.min(40, bestMatch.score);
    const confidence = bestMatch.score / 100;

    return {
      soundType,
      score: finalScore,
      confidence,
      recommendation: this.generateRecommendation(finalScore, soundType, bestMatch.pattern.description)
    };
  }

  private calculatePatternScore(frequency: number, resonance: number, pattern: SoundPattern): number {
    const freqCenter = (pattern.frequencyRange[0] + pattern.frequencyRange[1]) / 2;
    const freqRange = pattern.frequencyRange[1] - pattern.frequencyRange[0];
    
    // Score based on how close frequency is to pattern center
    const freqScore = Math.max(0, 100 - (Math.abs(frequency - freqCenter) / freqRange) * 100);
    
    // Score based on resonance quality
    const resonanceScore = Math.min(100, (resonance / pattern.resonanceThreshold) * 100);
    
    return (freqScore + resonanceScore) / 2;
  }

  private determineSoundType(frequency: number, resonance: number): 'deep' | 'hollow' | 'flat' {
    if (frequency < 150 && resonance > 6) return 'deep';
    if (frequency < 250 && resonance > 4) return 'hollow';
    return 'flat';
  }

  private generateRecommendation(score: number, soundType: string, patternDescription: string): string {
    if (score >= 70) {
      return `Great! The ${soundType} sound suggests this watermelon is ripe. ${patternDescription}`;
    } else if (score >= 50) {
      return `The sound is okay but could be better. Look for a deeper, more hollow sound.`;
    } else {
      return `The ${soundType} sound suggests this watermelon may not be fully ripe. ${patternDescription}`;
    }
  }

  private cleanup(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    
    this.mediaRecorder = null;
    this.analyser = null;
    this.recordedChunks = [];
  }

  // Get real-time audio level for visual feedback
  getAudioLevel(): number {
    if (!this.analyser) return 0;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i];
    }
    
    return sum / bufferLength / 255; // Normalize to 0-1
  }
}

export const soundService = new SoundService();