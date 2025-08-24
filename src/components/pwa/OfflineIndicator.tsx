import React, { useState, useEffect } from 'react';
import { pwaService } from '../../services/pwaService';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState({ pending: 0, lastSync: null as Date | null });
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      updateSyncStatus();
    };

    const handleOffline = () => {
      setIsOnline(false);
      updateSyncStatus();
    };

    const updateSyncStatus = () => {
      setSyncStatus(pwaService.getSyncQueueStatus());
    };

    // Initial status
    updateSyncStatus();

    // Listen for online/offline events
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Update sync status periodically
    const interval = setInterval(updateSyncStatus, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const handleSync = async () => {
    if (isOnline) {
      await pwaService.processSyncQueue();
      setSyncStatus(pwaService.getSyncQueueStatus());
    }
  };

  // Don't show anything if online and no pending sync
  if (isOnline && syncStatus.pending === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-40">
      <div className={`rounded-lg shadow-lg border p-3 ${
        isOnline 
          ? 'bg-blue-50 border-blue-200' 
          : 'bg-yellow-50 border-yellow-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              isOnline ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            
            <span className={`text-sm font-medium ${
              isOnline ? 'text-blue-800' : 'text-yellow-800'
            }`}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
            
            {syncStatus.pending > 0 && (
              <span className={`text-xs px-2 py-1 rounded-full ${
                isOnline 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                {syncStatus.pending} pending
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {syncStatus.pending > 0 && isOnline && (
              <button
                onClick={handleSync}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Sync
              </button>
            )}
            
            <button
              onClick={() => setShowDetails(!showDetails)}
              className={`${
                isOnline ? 'text-blue-600 hover:text-blue-800' : 'text-yellow-600 hover:text-yellow-800'
              }`}
            >
              <svg className={`w-4 h-4 transform transition-transform ${showDetails ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
        
        {showDetails && (
          <div className={`mt-3 pt-3 border-t text-sm ${
            isOnline 
              ? 'border-blue-200 text-blue-700' 
              : 'border-yellow-200 text-yellow-700'
          }`}>
            {!isOnline && (
              <div className="mb-2">
                <p className="font-medium">Limited functionality:</p>
                <ul className="text-xs mt-1 space-y-1">
                  <li>• Camera analysis unavailable</li>
                  <li>• Sound analysis unavailable</li>
                  <li>• Data sync paused</li>
                </ul>
              </div>
            )}
            
            {syncStatus.pending > 0 && (
              <div>
                <p className="font-medium">
                  {syncStatus.pending} item{syncStatus.pending !== 1 ? 's' : ''} waiting to sync
                </p>
                {syncStatus.lastSync && (
                  <p className="text-xs mt-1">
                    Last sync: {syncStatus.lastSync.toLocaleTimeString()}
                  </p>
                )}
              </div>
            )}
            
            {isOnline && syncStatus.pending === 0 && (
              <p className="text-xs">All data is synchronized</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};