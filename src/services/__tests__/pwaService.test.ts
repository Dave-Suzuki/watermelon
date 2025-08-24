import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PWAService } from '../pwaService';

// Mock navigator and window objects
const mockNavigator = {
  onLine: true,
  serviceWorker: {
    register: vi.fn(),
    addEventListener: vi.fn()
  }
};

const mockWindow = {
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  matchMedia: vi.fn(),
  dispatchEvent: vi.fn()
};

Object.defineProperty(global, 'navigator', {
  value: mockNavigator,
  writable: true
});

Object.defineProperty(global, 'window', {
  value: mockWindow,
  writable: true
});

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn()
};

Object.defineProperty(global, 'localStorage', {
  value: mockLocalStorage,
  writable: true
});

describe('PWAService', () => {
  let pwaService: PWAService;

  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigator.onLine = true;
    mockLocalStorage.getItem.mockReturnValue(null);
    pwaService = new PWAService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('registerServiceWorker', () => {
    it('should register service worker successfully', async () => {
      const mockRegistration = {
        addEventListener: vi.fn(),
        installing: null,
        waiting: null,
        active: null
      };
      
      mockNavigator.serviceWorker.register.mockResolvedValue(mockRegistration);

      const result = await pwaService.registerServiceWorker();

      expect(result).toBe(true);
      expect(mockNavigator.serviceWorker.register).toHaveBeenCalledWith('/sw.js', { scope: '/' });
    });

    it('should return false when service worker is not supported', async () => {
      const originalServiceWorker = mockNavigator.serviceWorker;
      delete (mockNavigator as any).serviceWorker;

      const result = await pwaService.registerServiceWorker();

      expect(result).toBe(false);
      
      // Restore
      mockNavigator.serviceWorker = originalServiceWorker;
    });

    it('should handle registration errors', async () => {
      mockNavigator.serviceWorker.register.mockRejectedValue(new Error('Registration failed'));

      const result = await pwaService.registerServiceWorker();

      expect(result).toBe(false);
    });
  });

  describe('isInstalled', () => {
    it('should return true when running in standalone mode', () => {
      mockWindow.matchMedia.mockReturnValue({ matches: true });

      const result = pwaService.isInstalled();

      expect(result).toBe(true);
      expect(mockWindow.matchMedia).toHaveBeenCalledWith('(display-mode: standalone)');
    });

    it('should return false when not in standalone mode', () => {
      mockWindow.matchMedia.mockReturnValue({ matches: false });

      const result = pwaService.isInstalled();

      expect(result).toBe(false);
    });
  });

  describe('isOnlineStatus', () => {
    it('should return current online status', () => {
      mockNavigator.onLine = true;
      expect(pwaService.isOnlineStatus()).toBe(true);

      mockNavigator.onLine = false;
      // Create new instance to pick up the change
      const newService = new PWAService();
      expect(newService.isOnlineStatus()).toBe(false);
    });
  });

  describe('addToSyncQueue', () => {
    it('should add item to sync queue', async () => {
      const item = {
        type: 'assessment' as const,
        data: { id: 'test-assessment', score: 85 }
      };

      await pwaService.addToSyncQueue(item);

      const status = pwaService.getSyncQueueStatus();
      expect(status.pending).toBe(1);
    });

    it('should save sync queue to localStorage', async () => {
      const item = {
        type: 'feedback' as const,
        data: { rating: 8 }
      };

      await pwaService.addToSyncQueue(item);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'pwa-sync-queue',
        expect.stringContaining('"type":"feedback"')
      );
    });
  });

  describe('getSyncQueueStatus', () => {
    it('should return correct sync queue status', () => {
      const status = pwaService.getSyncQueueStatus();
      
      expect(status).toHaveProperty('pending');
      expect(status).toHaveProperty('lastSync');
      expect(typeof status.pending).toBe('number');
    });
  });

  describe('clearSyncQueue', () => {
    it('should clear the sync queue', async () => {
      // Add an item first
      await pwaService.addToSyncQueue({
        type: 'assessment' as const,
        data: { id: 'test' }
      });

      expect(pwaService.getSyncQueueStatus().pending).toBe(1);

      // Clear the queue
      await pwaService.clearSyncQueue();

      expect(pwaService.getSyncQueueStatus().pending).toBe(0);
    });
  });

  describe('processSyncQueue', () => {
    it('should process sync queue when online', async () => {
      // Add items to queue
      await pwaService.addToSyncQueue({
        type: 'assessment' as const,
        data: { id: 'test1' }
      });
      
      await pwaService.addToSyncQueue({
        type: 'feedback' as const,
        data: { rating: 7 }
      });

      expect(pwaService.getSyncQueueStatus().pending).toBe(2);

      // Process queue
      await pwaService.processSyncQueue();

      // Items should be processed (in this mock implementation, they get removed)
      expect(pwaService.getSyncQueueStatus().pending).toBe(0);
    });
  });

  describe('event listeners', () => {
    it('should set up event listeners on construction', () => {
      expect(mockWindow.addEventListener).toHaveBeenCalledWith('beforeinstallprompt', expect.any(Function));
      expect(mockWindow.addEventListener).toHaveBeenCalledWith('online', expect.any(Function));
      expect(mockWindow.addEventListener).toHaveBeenCalledWith('offline', expect.any(Function));
      expect(mockWindow.addEventListener).toHaveBeenCalledWith('appinstalled', expect.any(Function));
    });
  });

  describe('sync queue persistence', () => {
    it('should load sync queue from localStorage on construction', () => {
      const storedQueue = JSON.stringify([
        {
          id: 'test-1',
          type: 'assessment',
          data: { id: 'assessment-1' },
          timestamp: new Date().toISOString(),
          retryCount: 0
        }
      ]);

      mockLocalStorage.getItem.mockReturnValue(storedQueue);

      const newService = new PWAService();
      const status = newService.getSyncQueueStatus();

      expect(status.pending).toBe(1);
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('pwa-sync-queue');
    });

    it('should handle corrupted localStorage data gracefully', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid json');

      const newService = new PWAService();
      const status = newService.getSyncQueueStatus();

      expect(status.pending).toBe(0);
    });
  });
});