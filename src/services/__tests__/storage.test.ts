import { describe, it, expect, beforeEach, vi } from 'vitest';
import { IndexedDBStorage, defaultPreferences } from '../storage';
import { WatermelonAssessment, UserPreferences } from '../../types';

// Mock IndexedDB more thoroughly for testing
const createMockIDBRequest = (result: any = null, error: any = null) => ({
  result,
  error,
  onsuccess: null as ((event: Event) => void) | null,
  onerror: null as ((event: Event) => void) | null,
});

const createMockObjectStore = () => ({
  add: vi.fn(),
  get: vi.fn(),
  getAll: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  clear: vi.fn(),
  count: vi.fn(),
  createIndex: vi.fn(),
  index: vi.fn().mockReturnValue({
    getAll: vi.fn(),
  }),
});

const createMockTransaction = (store: any) => ({
  objectStore: vi.fn().mockReturnValue(store),
  onerror: null as ((event: Event) => void) | null,
});

const createMockDatabase = (stores: Record<string, any>) => ({
  transaction: vi.fn().mockImplementation((storeNames: string[]) => 
    createMockTransaction(stores[storeNames[0]])
  ),
  createObjectStore: vi.fn(),
  objectStoreNames: {
    contains: vi.fn().mockReturnValue(false),
  },
});

describe('IndexedDBStorage', () => {
  let storage: IndexedDBStorage;
  let mockStore: any;
  let mockDatabase: any;

  beforeEach(() => {
    mockStore = createMockObjectStore();
    mockDatabase = createMockDatabase({
      assessments: mockStore,
      preferences: mockStore,
    });

    // Mock indexedDB.open
    const mockOpenRequest = createMockIDBRequest();
    mockOpenRequest.onsuccess = null;
    mockOpenRequest.onupgradeneeded = null;

    vi.spyOn(window.indexedDB, 'open').mockReturnValue(mockOpenRequest as any);

    storage = new IndexedDBStorage();

    // Simulate successful database opening
    setTimeout(() => {
      if (mockOpenRequest.onsuccess) {
        (mockOpenRequest as any).result = mockDatabase;
        mockOpenRequest.onsuccess(new Event('success'));
      }
    }, 0);
  });

  describe('saveAssessment', () => {
    it('should save assessment successfully', async () => {
      const assessment: WatermelonAssessment = {
        id: 'test-1',
        timestamp: new Date(),
        visualScore: 85,
        soundScore: 90,
        weightScore: 75,
        overallScore: 83,
        recommendation: 'buy',
      };

      const mockRequest = createMockIDBRequest();
      mockStore.add.mockReturnValue(mockRequest);

      const savePromise = storage.saveAssessment(assessment);

      // Simulate successful save
      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      await expect(savePromise).resolves.toBeUndefined();
      expect(mockStore.add).toHaveBeenCalledWith(assessment);
    });

    it('should handle save errors', async () => {
      const assessment: WatermelonAssessment = {
        id: 'test-1',
        timestamp: new Date(),
        visualScore: 85,
        soundScore: 90,
        weightScore: 75,
        overallScore: 83,
        recommendation: 'buy',
      };

      const mockRequest = createMockIDBRequest();
      mockStore.add.mockReturnValue(mockRequest);

      const savePromise = storage.saveAssessment(assessment);

      // Simulate error
      setTimeout(() => {
        if (mockRequest.onerror) {
          mockRequest.error = new Error('Save failed');
          mockRequest.onerror(new Event('error'));
        }
      }, 0);

      await expect(savePromise).rejects.toThrow();
    });
  });

  describe('getAssessment', () => {
    it('should retrieve assessment by id', async () => {
      const expectedAssessment: WatermelonAssessment = {
        id: 'test-1',
        timestamp: new Date(),
        visualScore: 85,
        soundScore: 90,
        weightScore: 75,
        overallScore: 83,
        recommendation: 'buy',
      };

      const mockRequest = createMockIDBRequest(expectedAssessment);
      mockStore.get.mockReturnValue(mockRequest);

      const getPromise = storage.getAssessment('test-1');

      // Simulate successful retrieval
      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      const result = await getPromise;
      expect(result).toEqual(expectedAssessment);
      expect(mockStore.get).toHaveBeenCalledWith('test-1');
    });

    it('should return null for non-existent assessment', async () => {
      const mockRequest = createMockIDBRequest(undefined);
      mockStore.get.mockReturnValue(mockRequest);

      const getPromise = storage.getAssessment('non-existent');

      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      const result = await getPromise;
      expect(result).toBeNull();
    });
  });

  describe('getAllAssessments', () => {
    it('should retrieve all assessments', async () => {
      const assessments: WatermelonAssessment[] = [
        {
          id: 'test-1',
          timestamp: new Date(),
          visualScore: 85,
          soundScore: 90,
          weightScore: 75,
          overallScore: 83,
          recommendation: 'buy',
        },
        {
          id: 'test-2',
          timestamp: new Date(),
          visualScore: 60,
          soundScore: 55,
          weightScore: 65,
          overallScore: 60,
          recommendation: 'skip',
        },
      ];

      const mockRequest = createMockIDBRequest(assessments);
      mockStore.getAll.mockReturnValue(mockRequest);

      const getAllPromise = storage.getAllAssessments();

      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      const result = await getAllPromise;
      expect(result).toEqual(assessments);
    });
  });

  describe('updateAssessment', () => {
    it('should update existing assessment', async () => {
      const assessment: WatermelonAssessment = {
        id: 'test-1',
        timestamp: new Date(),
        visualScore: 85,
        soundScore: 90,
        weightScore: 75,
        overallScore: 83,
        recommendation: 'buy',
        actualTasteRating: 9,
      };

      const mockRequest = createMockIDBRequest();
      mockStore.put.mockReturnValue(mockRequest);

      const updatePromise = storage.updateAssessment(assessment);

      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      await expect(updatePromise).resolves.toBeUndefined();
      expect(mockStore.put).toHaveBeenCalledWith(assessment);
    });
  });

  describe('deleteAssessment', () => {
    it('should delete assessment by id', async () => {
      const mockRequest = createMockIDBRequest();
      mockStore.delete.mockReturnValue(mockRequest);

      const deletePromise = storage.deleteAssessment('test-1');

      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      await expect(deletePromise).resolves.toBeUndefined();
      expect(mockStore.delete).toHaveBeenCalledWith('test-1');
    });
  });

  describe('preferences', () => {
    it('should save and retrieve user preferences', async () => {
      const preferences: UserPreferences = {
        enableSoundFeedback: false,
        preferredUnits: 'imperial',
        cameraQuality: 'medium',
        autoSaveAssessments: false,
      };

      // Mock save
      const mockSaveRequest = createMockIDBRequest();
      mockStore.put.mockReturnValue(mockSaveRequest);

      const savePromise = storage.savePreferences(preferences);

      setTimeout(() => {
        if (mockSaveRequest.onsuccess) {
          mockSaveRequest.onsuccess(new Event('success'));
        }
      }, 0);

      await savePromise;

      // Mock retrieve
      const mockGetRequest = createMockIDBRequest({ ...preferences, id: 'user_preferences' });
      mockStore.get.mockReturnValue(mockGetRequest);

      const getPromise = storage.getPreferences();

      setTimeout(() => {
        if (mockGetRequest.onsuccess) {
          mockGetRequest.onsuccess(new Event('success'));
        }
      }, 0);

      const result = await getPromise;
      expect(result).toEqual(preferences);
    });

    it('should return null when no preferences exist', async () => {
      const mockRequest = createMockIDBRequest(undefined);
      mockStore.get.mockReturnValue(mockRequest);

      const getPromise = storage.getPreferences();

      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      const result = await getPromise;
      expect(result).toBeNull();
    });
  });

  describe('clearAllData', () => {
    it('should clear all data from both stores', async () => {
      const mockAssessmentRequest = createMockIDBRequest();
      const mockPreferencesRequest = createMockIDBRequest();
      
      mockStore.clear.mockReturnValueOnce(mockAssessmentRequest)
                   .mockReturnValueOnce(mockPreferencesRequest);

      const clearPromise = storage.clearAllData();

      setTimeout(() => {
        if (mockAssessmentRequest.onsuccess) {
          mockAssessmentRequest.onsuccess(new Event('success'));
        }
        if (mockPreferencesRequest.onsuccess) {
          mockPreferencesRequest.onsuccess(new Event('success'));
        }
      }, 0);

      await expect(clearPromise).resolves.toBeUndefined();
      expect(mockStore.clear).toHaveBeenCalledTimes(2);
    });
  });

  describe('exportData', () => {
    it('should export all data as JSON string', async () => {
      const assessments: WatermelonAssessment[] = [{
        id: 'test-1',
        timestamp: new Date(),
        visualScore: 85,
        soundScore: 90,
        weightScore: 75,
        overallScore: 83,
        recommendation: 'buy',
      }];

      const preferences: UserPreferences = defaultPreferences;

      // Mock the methods directly on the storage instance
      vi.spyOn(storage, 'getAllAssessments').mockResolvedValue(assessments);
      vi.spyOn(storage, 'getPreferences').mockResolvedValue(preferences);

      const result = await storage.exportData();
      const exportData = JSON.parse(result);

      expect(exportData.assessments).toHaveLength(1);
      expect(exportData.assessments[0].id).toBe(assessments[0].id);
      expect(exportData.assessments[0].visualScore).toBe(assessments[0].visualScore);
      expect(exportData.preferences).toEqual(preferences);
      expect(exportData.exportDate).toBeDefined();
      expect(exportData.version).toBeDefined();
    });
  });

  describe('importData', () => {
    it('should import valid data successfully', async () => {
      const importData = {
        assessments: [{
          id: 'imported-1',
          timestamp: '2023-12-01T10:00:00.000Z',
          visualScore: 85,
          soundScore: 90,
          weightScore: 75,
          overallScore: 83,
          recommendation: 'buy',
        }],
        preferences: defaultPreferences,
        exportDate: '2023-12-01T10:00:00.000Z',
        version: 1,
      };

      // Mock the methods directly on the storage instance
      vi.spyOn(storage, 'clearAllData').mockResolvedValue();
      vi.spyOn(storage, 'saveAssessment').mockResolvedValue();
      vi.spyOn(storage, 'savePreferences').mockResolvedValue();

      await expect(storage.importData(JSON.stringify(importData))).resolves.toBeUndefined();
      
      expect(storage.clearAllData).toHaveBeenCalled();
      expect(storage.saveAssessment).toHaveBeenCalledWith(expect.objectContaining({
        id: 'imported-1',
        timestamp: expect.any(Date),
      }));
      expect(storage.savePreferences).toHaveBeenCalledWith(defaultPreferences);
    });

    it('should reject invalid import data', async () => {
      const invalidData = { invalid: 'data' };

      await expect(storage.importData(JSON.stringify(invalidData)))
        .rejects.toThrow('Invalid import data format');
    });

    it('should reject malformed JSON', async () => {
      await expect(storage.importData('invalid json'))
        .rejects.toThrow('Failed to import data');
    });
  });

  describe('getAssessmentCount', () => {
    it('should return the count of assessments', async () => {
      const mockRequest = createMockIDBRequest(5);
      mockStore.count.mockReturnValue(mockRequest);

      const countPromise = storage.getAssessmentCount();

      setTimeout(() => {
        if (mockRequest.onsuccess) {
          mockRequest.onsuccess(new Event('success'));
        }
      }, 0);

      const result = await countPromise;
      expect(result).toBe(5);
    });
  });
});

describe('defaultPreferences', () => {
  it('should have expected default values', () => {
    expect(defaultPreferences).toEqual({
      enableSoundFeedback: true,
      preferredUnits: 'metric',
      cameraQuality: 'high',
      autoSaveAssessments: true,
    });
  });
});