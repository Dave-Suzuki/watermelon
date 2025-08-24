import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AssessmentWorkflow } from '../components/assessment/AssessmentWorkflow';
import { AssessmentEngine } from '../services/assessmentEngine';
import { storageService } from '../services/storage';
import type { WatermelonAssessment, AssessmentCriteria } from '../types';

// Mock services
vi.mock('../services/storage');
vi.mock('../services/cameraService');
vi.mock('../services/soundService');
vi.mock('../services/weightService');

const mockStorageService = vi.mocked(storageService);

describe('End-to-End Assessment Workflow Tests', () => {
  const mockOnComplete = vi.fn();
  const mockOnCancel = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
    mockStorageService.saveAssessment.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Simple Assessment Workflow', () => {
    it('should complete a full simple assessment workflow', async () => {
      const user = userEvent.setup();
      
      render(
        <AssessmentWorkflow 
          onComplete={mockOnComplete}
          onCancel={mockOnCancel}
        />
      );

      // Step 1: Mode selection
      expect(screen.getByText('Choose Assessment Mode')).toBeInTheDocument();
      
      const simpleButton = screen.getByRole('button', { name: /simple assessment/i });
      await user.click(simpleButton);

      // Step 2: Visual assessment
      await waitFor(() => {
        expect(screen.getByText('Visual Assessment')).toBeInTheDocument();
      });
      
      // Fill out visual criteria
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      
      await user.click(screen.getByRole('button', { name: /next/i }));

      // Step 3: Sound assessment
      await waitFor(() => {
        expect(screen.getByText('Sound Test')).toBeInTheDocument();
      });
      
      // Fill out sound criteria - just select hollow, resonance should have default
      await user.click(screen.getByRole('button', { name: /hollow/i }));
      
      // Wait for the next button to be enabled and click it
      await waitFor(() => {
        const nextButton = screen.getByRole('button', { name: /next/i });
        expect(nextButton).not.toBeDisabled();
      });
      
      await user.click(screen.getByRole('button', { name: /next/i }));

      // Step 4: Weight assessment
      await waitFor(() => {
        expect(screen.getByText('Weight Check')).toBeInTheDocument();
      });
      
      // Fill out weight criteria
      await user.click(screen.getByRole('button', { name: /heavy/i }));
      
      // Wait for complete button to be enabled
      await waitFor(() => {
        const completeButton = screen.getByRole('button', { name: /complete assessment/i });
        expect(completeButton).not.toBeDisabled();
      });
      
      await user.click(screen.getByRole('button', { name: /complete assessment/i }));

      // Step 5: Results
      await waitFor(() => {
        expect(screen.getByText('Assessment Complete')).toBeInTheDocument();
      });
      
      // Save assessment
      const saveButton = screen.getByRole('button', { name: /save assessment/i });
      await user.click(saveButton);
      
      // Verify onComplete was called with correct data
      expect(mockOnComplete).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
          timestamp: expect.any(Date),
          visualScore: expect.any(Number),
          soundScore: expect.any(Number),
          weightScore: expect.any(Number),
          overallScore: expect.any(Number),
          recommendation: expect.stringMatching(/buy|skip|uncertain/)
        })
      );
    });

    it('should allow navigation between steps', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      // Select simple mode
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));

      // Complete visual step
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));

      // Go to sound step, then back
      await waitFor(() => {
        expect(screen.getByText('Sound Test')).toBeInTheDocument();
      });
      
      const previousButton = screen.getByRole('button', { name: /previous/i });
      await user.click(previousButton);

      // Should be back to visual step
      await waitFor(() => {
        expect(screen.getByText('Visual Assessment')).toBeInTheDocument();
      });
      
      // Visual selections should be preserved
      expect(screen.getByRole('button', { name: /cream/i })).toHaveClass('bg-blue-500');
    });

    it('should handle assessment restart', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      // Complete full assessment quickly
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Visual
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Sound
      await user.click(screen.getByRole('button', { name: /hollow/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Weight
      await user.click(screen.getByRole('button', { name: /heavy/i }));
      await user.click(screen.getByRole('button', { name: /complete assessment/i }));

      // Should show results
      await waitFor(() => {
        expect(screen.getByText(/assessment complete/i)).toBeInTheDocument();
      });

      // Restart assessment
      const restartButton = screen.getByRole('button', { name: /assess another/i });
      await user.click(restartButton);

      // Should be back to mode selection
      expect(screen.getByText('Choose Assessment Mode')).toBeInTheDocument();
    });
  });

  describe('Advanced Assessment Workflow', () => {
    it('should handle advanced mode selection and fallback', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      // Select advanced mode
      const advancedButton = screen.getByRole('button', { name: /ai-powered assessment/i });
      await user.click(advancedButton);

      // Should show camera workflow (mocked to show fallback)
      await waitFor(() => {
        expect(screen.getByText(/camera analysis/i)).toBeInTheDocument();
      });
    });

    it('should allow switching between modes', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      // Select simple mode first
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Should show visual assessment
      expect(screen.getByText('Visual Assessment')).toBeInTheDocument();
      
      // Switch mode
      const changeModeButton = screen.getByRole('button', { name: /change mode/i });
      await user.click(changeModeButton);
      
      // Should be back to mode selection
      expect(screen.getByText('Choose Assessment Mode')).toBeInTheDocument();
    });
  });

  describe('Assessment Engine Integration', () => {
    it('should calculate scores correctly for excellent watermelon', () => {
      const engine = new AssessmentEngine();
      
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
      
      expect(result.score).toBeGreaterThan(80);
      expect(result.recommendation).toBe('buy');
      expect(result.explanation).toContain('excellent');
    });

    it('should calculate scores correctly for poor watermelon', () => {
      const engine = new AssessmentEngine();
      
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
          resonanceQuality: 3,
          frequencyPattern: [300, 500, 700, 900]
        },
        weight: {
          relativeWeight: 'light',
          comparisonCount: 1,
          sizeToWeightRatio: 0.2
        }
      };

      const result = engine.evaluateWatermelon(criteria);
      
      expect(result.score).toBeLessThan(60);
      expect(result.recommendation).toBe('skip');
      expect(result.explanation).toContain('poor');
    });

    it('should handle uncertain cases', () => {
      const engine = new AssessmentEngine();
      
      const criteria: AssessmentCriteria = {
        visual: {
          fieldSpotColor: 'cream',
          stemCondition: 'missing',
          surfacePattern: 'uniform',
          shape: 'symmetrical',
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
          sizeToWeightRatio: 0.5
        }
      };

      const result = engine.evaluateWatermelon(criteria);
      
      expect(result.score).toBeGreaterThanOrEqual(60);
      expect(result.score).toBeLessThan(80);
      expect(result.recommendation).toBe('uncertain');
    });
  });

  describe('Data Flow Integration', () => {
    it('should properly integrate visual, sound, and weight data', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      // Complete assessment with specific values
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Visual - excellent indicators
      await user.click(screen.getByRole('button', { name: /yellow/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Sound - excellent indicators
      await user.click(screen.getByRole('button', { name: /deep/i }));
      const resonanceSlider = screen.getByRole('slider');
      fireEvent.change(resonanceSlider, { target: { value: '9' } });
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Weight - excellent indicators
      await user.click(screen.getByRole('button', { name: /heavy/i }));
      const comparisonInput = screen.getByDisplayValue('1');
      await user.clear(comparisonInput);
      await user.type(comparisonInput, '5');
      const ratioSlider = screen.getByRole('slider');
      fireEvent.change(ratioSlider, { target: { value: '0.9' } });
      await user.click(screen.getByRole('button', { name: /complete assessment/i }));

      // Should show excellent results
      await waitFor(() => {
        expect(screen.getByText(/assessment complete/i)).toBeInTheDocument();
      });

      // Save and verify the assessment data
      await user.click(screen.getByRole('button', { name: /save assessment/i }));

      expect(mockOnComplete).toHaveBeenCalledWith(
        expect.objectContaining({
          visualScore: expect.any(Number),
          soundScore: expect.any(Number),
          weightScore: expect.any(Number),
          overallScore: expect.any(Number),
          recommendation: 'buy'
        })
      );

      const savedAssessment = mockOnComplete.mock.calls[0][0] as WatermelonAssessment;
      expect(savedAssessment.visualScore).toBeGreaterThan(80);
      expect(savedAssessment.soundScore).toBeGreaterThan(80);
      expect(savedAssessment.weightScore).toBeGreaterThan(80);
      expect(savedAssessment.overallScore).toBeGreaterThan(80);
    });
  });

  describe('Error Handling', () => {
    it('should handle storage errors gracefully', async () => {
      const user = userEvent.setup();
      mockStorageService.saveAssessment.mockRejectedValue(new Error('Storage failed'));
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      // Complete assessment quickly
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Visual step
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Sound step
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /hollow/i })).toBeInTheDocument();
      });
      await user.click(screen.getByRole('button', { name: /hollow/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Weight step
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /heavy/i })).toBeInTheDocument();
      });
      await user.click(screen.getByRole('button', { name: /heavy/i }));
      
      await waitFor(() => {
        const completeButton = screen.getByRole('button', { name: /complete assessment/i });
        expect(completeButton).not.toBeDisabled();
      });
      await user.click(screen.getByRole('button', { name: /complete assessment/i }));

      // Save the assessment
      await waitFor(() => {
        expect(screen.getByText('Assessment Complete')).toBeInTheDocument();
      });
      
      const saveButton = screen.getByRole('button', { name: /save assessment/i });
      await user.click(saveButton);

      // Should call onComplete even if storage fails
      await waitFor(() => {
        expect(mockOnComplete).toHaveBeenCalled();
      });
    });

    it('should handle incomplete assessment data', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Try to proceed without completing visual assessment
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeDisabled();
      
      // Complete one field
      await user.click(screen.getByRole('button', { name: /cream/i }));
      
      // Should still be disabled
      expect(nextButton).toBeDisabled();
      
      // Complete all required fields
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      
      // Now should be enabled
      expect(nextButton).toBeEnabled();
    });
  });

  describe('User Experience', () => {
    it('should show progress indicators correctly', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Check that we're on the first step
      await waitFor(() => {
        expect(screen.getByText('Visual Assessment')).toBeInTheDocument();
      });
      
      // Complete visual and move to sound
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Check that we moved to sound step
      await waitFor(() => {
        expect(screen.getByText('Sound Test')).toBeInTheDocument();
      });
    });

    it('should provide helpful tips and guidance', async () => {
      const user = userEvent.setup();
      
      render(<AssessmentWorkflow onComplete={mockOnComplete} />);

      await user.click(screen.getByRole('button', { name: /simple assessment/i }));
      
      // Complete visual step
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Sound step should show tip
      await waitFor(() => {
        expect(screen.getByText(/tip:/i)).toBeInTheDocument();
        expect(screen.getByText(/tap the watermelon/i)).toBeInTheDocument();
      });
    });
  });
});