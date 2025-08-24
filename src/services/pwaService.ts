// PWA Service for managing service worker and offline functionality

export interface PWAInstallPrompt {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface SyncQueueItem {
  id: string;
  type: 'assessment' | 'feedback' | 'settings';
  data: any;
  timestamp: Date;
  retryCount: number;
}

export class PWAService {
  private swRegistration: ServiceWorkerRegistration | null = null;
  private installPrompt: PWAInstallPrompt | null = null;
  private syncQueue: SyncQueueItem[] = [];
  private isOnline = navigator.onLine;

  constructor() {
    this.setupEventListeners();
    this.loadSyncQueue();
  }

  /**
   * Register the service worker
   */
  async registerServiceWorker(): Promise<boolean> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported');
      return false;
    }

    try {
      this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      console.log('Service Worker registered successfully:', this.swRegistration);

      // Handle service worker updates
      this.swRegistration.addEventListener('updatefound', () => {
        const newWorker = this.swRegistration!.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker is available
              this.notifyUpdate();
            }
          });
        }
      });

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        this.handleServiceWorkerMessage(event.data);
      });

      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  /**
   * Check if the app can be installed as PWA
   */
  canInstall(): boolean {
    return this.installPrompt !== null;
  }

  /**
   * Trigger PWA installation
   */
  async installPWA(): Promise<boolean> {
    if (!this.installPrompt) {
      return false;
    }

    try {
      await this.installPrompt.prompt();
      const choiceResult = await this.installPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        console.log('PWA installation accepted');
        this.installPrompt = null;
        return true;
      } else {
        console.log('PWA installation dismissed');
        return false;
      }
    } catch (error) {
      console.error('PWA installation failed:', error);
      return false;
    }
  }

  /**
   * Check if the app is running as installed PWA
   */
  isInstalled(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches ||
           (window.navigator as any).standalone === true;
  }

  /**
   * Check online status
   */
  isOnlineStatus(): boolean {
    return this.isOnline;
  }

  /**
   * Add item to sync queue for offline support
   */
  async addToSyncQueue(item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>): Promise<void> {
    const queueItem: SyncQueueItem = {
      id: this.generateId(),
      timestamp: new Date(),
      retryCount: 0,
      ...item
    };

    this.syncQueue.push(queueItem);
    await this.saveSyncQueue();

    // Try to sync immediately if online
    if (this.isOnline) {
      await this.processSyncQueue();
    } else {
      // Register for background sync
      await this.registerBackgroundSync();
    }
  }

  /**
   * Process sync queue when coming back online
   */
  async processSyncQueue(): Promise<void> {
    if (this.syncQueue.length === 0) {
      return;
    }

    console.log('Processing sync queue:', this.syncQueue.length, 'items');

    const itemsToRemove: string[] = [];

    for (const item of this.syncQueue) {
      try {
        await this.syncItem(item);
        itemsToRemove.push(item.id);
        console.log('Synced item:', item.id);
      } catch (error) {
        console.error('Failed to sync item:', item.id, error);
        
        // Increment retry count
        item.retryCount++;
        
        // Remove items that have failed too many times
        if (item.retryCount >= 3) {
          itemsToRemove.push(item.id);
          console.warn('Removing item after max retries:', item.id);
        }
      }
    }

    // Remove successfully synced or failed items
    this.syncQueue = this.syncQueue.filter(item => !itemsToRemove.includes(item.id));
    await this.saveSyncQueue();
  }

  /**
   * Get sync queue status
   */
  getSyncQueueStatus(): { pending: number; lastSync: Date | null } {
    return {
      pending: this.syncQueue.length,
      lastSync: this.syncQueue.length > 0 ? 
        new Date(Math.max(...this.syncQueue.map(item => item.timestamp.getTime()))) : 
        null
    };
  }

  /**
   * Clear sync queue
   */
  async clearSyncQueue(): Promise<void> {
    this.syncQueue = [];
    await this.saveSyncQueue();
  }

  /**
   * Update service worker
   */
  async updateServiceWorker(): Promise<void> {
    if (!this.swRegistration) {
      return;
    }

    const newWorker = this.swRegistration.waiting;
    if (newWorker) {
      newWorker.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  }

  /**
   * Cache assessment data for offline access
   */
  async cacheAssessmentData(assessment: any): Promise<void> {
    if (this.swRegistration && this.swRegistration.active) {
      this.swRegistration.active.postMessage({
        type: 'CACHE_ASSESSMENT',
        assessment
      });
    }
  }

  private setupEventListeners(): void {
    // PWA install prompt
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installPrompt = event as any;
      console.log('PWA install prompt available');
    });

    // Online/offline status
    window.addEventListener('online', () => {
      console.log('App came online');
      this.isOnline = true;
      this.processSyncQueue();
    });

    window.addEventListener('offline', () => {
      console.log('App went offline');
      this.isOnline = false;
    });

    // App installed
    window.addEventListener('appinstalled', () => {
      console.log('PWA was installed');
      this.installPrompt = null;
    });
  }

  private handleServiceWorkerMessage(data: any): void {
    console.log('Message from service worker:', data);

    switch (data.type) {
      case 'SYNC_COMPLETE':
        console.log('Background sync completed:', data.data.syncedCount, 'items');
        break;
      case 'UPDATE_AVAILABLE':
        this.notifyUpdate();
        break;
    }
  }

  private notifyUpdate(): void {
    // Dispatch custom event for UI to handle
    window.dispatchEvent(new CustomEvent('pwa-update-available'));
  }

  private async registerBackgroundSync(): Promise<void> {
    if (this.swRegistration && 'sync' in window.ServiceWorkerRegistration.prototype) {
      try {
        // Background sync is not available in all browsers
        if ('sync' in this.swRegistration) {
          await (this.swRegistration as any).sync.register('assessment-sync');
        }
        console.log('Background sync registered');
      } catch (error) {
        console.error('Background sync registration failed:', error);
      }
    }
  }

  private async syncItem(item: SyncQueueItem): Promise<void> {
    // In a real app, this would sync to a server
    // For now, we'll just simulate the sync
    switch (item.type) {
      case 'assessment':
        // Sync assessment data
        console.log('Syncing assessment:', item.data.id);
        break;
      case 'feedback':
        // Sync taste feedback
        console.log('Syncing feedback:', item.data);
        break;
      case 'settings':
        // Sync user settings
        console.log('Syncing settings:', item.data);
        break;
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async loadSyncQueue(): Promise<void> {
    try {
      const stored = localStorage.getItem('pwa-sync-queue');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.syncQueue = parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }));
      }
    } catch (error) {
      console.error('Failed to load sync queue:', error);
      this.syncQueue = [];
    }
  }

  private async saveSyncQueue(): Promise<void> {
    try {
      localStorage.setItem('pwa-sync-queue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Failed to save sync queue:', error);
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// Singleton instance
export const pwaService = new PWAService();