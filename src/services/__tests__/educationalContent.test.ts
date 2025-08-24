import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EducationalContentService } from '../educationalContent';

// Mock Audio constructor
global.Audio = vi.fn().mockImplementation(() => ({
  play: vi.fn().mockResolvedValue(undefined),
}));

describe('EducationalContentService', () => {
  let service: EducationalContentService;

  beforeEach(() => {
    // Reset singleton instance for each test
    (EducationalContentService as any).instance = undefined;
    service = EducationalContentService.getInstance();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance when called multiple times', () => {
      const instance1 = EducationalContentService.getInstance();
      const instance2 = EducationalContentService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('Guide Content', () => {
    it('should return all guide sections', () => {
      const sections = service.getGuideContent();
      expect(sections).toHaveLength(6);
      expect(sections[0]).toHaveProperty('id', 'field-spot');
      expect(sections[0]).toHaveProperty('title');
      expect(sections[0]).toHaveProperty('description');
    });

    it('should return a specific guide section by id', () => {
      const section = service.getGuideSectionById('field-spot');
      expect(section).toBeDefined();
      expect(section?.title).toBe('Field Spot Color');
    });

    it('should return undefined for non-existent section id', () => {
      const section = service.getGuideSectionById('non-existent');
      expect(section).toBeUndefined();
    });
  });

  describe('Tips and Common Mistakes', () => {
    it('should return tips array', () => {
      const tips = service.getTips();
      expect(Array.isArray(tips)).toBe(true);
      expect(tips.length).toBeGreaterThan(0);
      expect(typeof tips[0]).toBe('string');
    });

    it('should return common mistakes array', () => {
      const mistakes = service.getCommonMistakes();
      expect(Array.isArray(mistakes)).toBe(true);
      expect(mistakes.length).toBeGreaterThan(0);
      expect(typeof mistakes[0]).toBe('string');
    });
  });

  describe('Search Functionality', () => {
    it('should search by title', () => {
      const results = service.searchContent('field spot');
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('field-spot');
    });

    it('should search by description content', () => {
      const results = service.searchContent('webbing');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.id === 'surface-pattern')).toBe(true);
    });

    it('should be case insensitive', () => {
      const results1 = service.searchContent('FIELD SPOT');
      const results2 = service.searchContent('field spot');
      expect(results1).toEqual(results2);
    });

    it('should return empty array for no matches', () => {
      const results = service.searchContent('nonexistent term');
      expect(results).toHaveLength(0);
    });

    it('should return all sections for empty search', () => {
      const results = service.searchContent('');
      expect(results).toHaveLength(6);
    });
  });

  describe('Audio Pronunciation', () => {
    it('should play audio successfully', async () => {
      const mockPlay = vi.fn().mockResolvedValue(undefined);
      global.Audio = vi.fn().mockImplementation(() => ({
        play: mockPlay,
      }));

      await service.playAudioPronunciation('/audio/test.mp3');
      expect(global.Audio).toHaveBeenCalledWith('/audio/test.mp3');
      expect(mockPlay).toHaveBeenCalled();
    });

    it('should handle audio playback errors gracefully', async () => {
      const mockPlay = vi.fn().mockRejectedValue(new Error('Audio failed'));
      global.Audio = vi.fn().mockImplementation(() => ({
        play: mockPlay,
      }));

      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      await expect(service.playAudioPronunciation('/audio/test.mp3')).resolves.not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith('Audio playback failed:', expect.any(Error));

      consoleSpy.mockRestore();
    });
  });

  describe('Content Structure Validation', () => {
    it('should have all required fields in guide sections', () => {
      const sections = service.getGuideContent();
      sections.forEach(section => {
        expect(section).toHaveProperty('id');
        expect(section).toHaveProperty('title');
        expect(section).toHaveProperty('description');
        expect(typeof section.id).toBe('string');
        expect(typeof section.title).toBe('string');
        expect(typeof section.description).toBe('string');
        expect(section.id.length).toBeGreaterThan(0);
        expect(section.title.length).toBeGreaterThan(0);
        expect(section.description.length).toBeGreaterThan(0);
      });
    });

    it('should have unique section ids', () => {
      const sections = service.getGuideContent();
      const ids = sections.map(s => s.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have audio URLs for all sections', () => {
      const sections = service.getGuideContent();
      sections.forEach(section => {
        expect(section.audioUrl).toBeDefined();
        expect(typeof section.audioUrl).toBe('string');
        expect(section.audioUrl?.startsWith('/audio/')).toBe(true);
      });
    });
  });
});