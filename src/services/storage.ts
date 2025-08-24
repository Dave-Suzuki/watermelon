import { WatermelonAssessment, UserPreferences } from '../types';

// IndexedDB configuration
const DB_NAME = 'WatermelonPickerDB';
const DB_VERSION = 1;
const ASSESSMENTS_STORE = 'assessments';
const PREFERENCES_STORE = 'preferences';

// Storage interface
export interface StorageService {
  // Assessment operations
  saveAssessment(assessment: WatermelonAssessment): Promise<void>;
  getAssessment(id: string): Promise<WatermelonAssessment | null>;
  getAllAssessments(): Promise<WatermelonAssessment[]>;
  deleteAssessment(id: string): Promise<void>;
  updateAssessment(assessment: WatermelonAssessment): Promise<void>;
  
  // Preferences operations
  savePreferences(preferences: UserPreferences): Promise<void>;
  getPreferences(): Promise<UserPreferences | null>;
  
  // Utility operations
  clearAllData(): Promise<void>;
  exportData(): Promise<string>;
  importData(data: string): Promise<void>;
}

// IndexedDB wrapper class
export class IndexedDBStorage implements StorageService {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.initPromise = this.initDB();
  }

  private async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create assessments store
        if (!db.objectStoreNames.contains(ASSESSMENTS_STORE)) {
          const assessmentStore = db.createObjectStore(ASSESSMENTS_STORE, { keyPath: 'id' });
          assessmentStore.createIndex('timestamp', 'timestamp', { unique: false });
          assessmentStore.createIndex('recommendation', 'recommendation', { unique: false });
        }

        // Create preferences store
        if (!db.objectStoreNames.contains(PREFERENCES_STORE)) {
          db.createObjectStore(PREFERENCES_STORE, { keyPath: 'id' });
        }
      };
    });
  }

  private async ensureDB(): Promise<IDBDatabase> {
    if (this.initPromise) {
      await this.initPromise;
      this.initPromise = null;
    }
    
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    return this.db;
  }

  private async performTransaction<T>(
    storeName: string,
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    const db = await this.ensureDB();
    const transaction = db.transaction([storeName], mode);
    const store = transaction.objectStore(storeName);
    const request = operation(store);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  // Assessment operations
  async saveAssessment(assessment: WatermelonAssessment): Promise<void> {
    await this.performTransaction(ASSESSMENTS_STORE, 'readwrite', (store) => 
      store.add(assessment)
    );
  }

  async getAssessment(id: string): Promise<WatermelonAssessment | null> {
    const result = await this.performTransaction(ASSESSMENTS_STORE, 'readonly', (store) => 
      store.get(id)
    );
    return result || null;
  }

  async getAllAssessments(): Promise<WatermelonAssessment[]> {
    const result = await this.performTransaction(ASSESSMENTS_STORE, 'readonly', (store) => 
      store.getAll()
    );
    return result || [];
  }

  async deleteAssessment(id: string): Promise<void> {
    await this.performTransaction(ASSESSMENTS_STORE, 'readwrite', (store) => 
      store.delete(id)
    );
  }

  async updateAssessment(assessment: WatermelonAssessment): Promise<void> {
    await this.performTransaction(ASSESSMENTS_STORE, 'readwrite', (store) => 
      store.put(assessment)
    );
  }

  // Preferences operations
  async savePreferences(preferences: UserPreferences): Promise<void> {
    const prefWithId = { ...preferences, id: 'user_preferences' };
    await this.performTransaction(PREFERENCES_STORE, 'readwrite', (store) => 
      store.put(prefWithId)
    );
  }

  async getPreferences(): Promise<UserPreferences | null> {
    const result = await this.performTransaction(PREFERENCES_STORE, 'readonly', (store) => 
      store.get('user_preferences')
    );
    
    if (result) {
      // Remove the id field before returning
      const { id, ...preferences } = result;
      return preferences as UserPreferences;
    }
    
    return null;
  }

  // Utility operations
  async clearAllData(): Promise<void> {
    const db = await this.ensureDB();
    const transaction = db.transaction([ASSESSMENTS_STORE, PREFERENCES_STORE], 'readwrite');
    
    const assessmentStore = transaction.objectStore(ASSESSMENTS_STORE);
    const preferencesStore = transaction.objectStore(PREFERENCES_STORE);
    
    await Promise.all([
      new Promise<void>((resolve, reject) => {
        const request = assessmentStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      }),
      new Promise<void>((resolve, reject) => {
        const request = preferencesStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      })
    ]);
  }

  async exportData(): Promise<string> {
    const assessments = await this.getAllAssessments();
    const preferences = await this.getPreferences();
    
    const exportData = {
      assessments,
      preferences,
      exportDate: new Date().toISOString(),
      version: DB_VERSION
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  async importData(data: string): Promise<void> {
    try {
      const importData = JSON.parse(data);
      
      if (!importData.assessments || !Array.isArray(importData.assessments)) {
        throw new Error('Invalid import data format');
      }
      
      // Clear existing data
      await this.clearAllData();
      
      // Import assessments
      for (const assessment of importData.assessments) {
        // Convert timestamp string back to Date object
        if (typeof assessment.timestamp === 'string') {
          assessment.timestamp = new Date(assessment.timestamp);
        }
        await this.saveAssessment(assessment);
      }
      
      // Import preferences if available
      if (importData.preferences) {
        await this.savePreferences(importData.preferences);
      }
      
    } catch (error) {
      throw new Error(`Failed to import data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Query methods for advanced filtering
  async getAssessmentsByDateRange(startDate: Date, endDate: Date): Promise<WatermelonAssessment[]> {
    const db = await this.ensureDB();
    const transaction = db.transaction([ASSESSMENTS_STORE], 'readonly');
    const store = transaction.objectStore(ASSESSMENTS_STORE);
    const index = store.index('timestamp');
    
    const range = IDBKeyRange.bound(startDate, endDate);
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(range);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getAssessmentsByRecommendation(recommendation: 'buy' | 'skip' | 'uncertain'): Promise<WatermelonAssessment[]> {
    const db = await this.ensureDB();
    const transaction = db.transaction([ASSESSMENTS_STORE], 'readonly');
    const store = transaction.objectStore(ASSESSMENTS_STORE);
    const index = store.index('recommendation');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(recommendation);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getAssessmentCount(): Promise<number> {
    const db = await this.ensureDB();
    const transaction = db.transaction([ASSESSMENTS_STORE], 'readonly');
    const store = transaction.objectStore(ASSESSMENTS_STORE);
    
    return new Promise((resolve, reject) => {
      const request = store.count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

// Create and export a singleton instance
export const storageService = new IndexedDBStorage();

// Default user preferences
export const defaultPreferences: UserPreferences = {
  enableSoundFeedback: true,
  preferredUnits: 'metric',
  cameraQuality: 'high',
  autoSaveAssessments: true
};