import '@testing-library/jest-dom';

// Mock IndexedDB for testing
const mockIDBRequest = {
  result: null,
  error: null,
  onsuccess: null as ((event: Event) => void) | null,
  onerror: null as ((event: Event) => void) | null,
};

const mockIDBObjectStore = {
  add: vi.fn().mockReturnValue(mockIDBRequest),
  get: vi.fn().mockReturnValue(mockIDBRequest),
  getAll: vi.fn().mockReturnValue(mockIDBRequest),
  put: vi.fn().mockReturnValue(mockIDBRequest),
  delete: vi.fn().mockReturnValue(mockIDBRequest),
  clear: vi.fn().mockReturnValue(mockIDBRequest),
  count: vi.fn().mockReturnValue(mockIDBRequest),
  createIndex: vi.fn(),
  index: vi.fn().mockReturnValue({
    getAll: vi.fn().mockReturnValue(mockIDBRequest),
  }),
};

const mockIDBTransaction = {
  objectStore: vi.fn().mockReturnValue(mockIDBObjectStore),
  onerror: null as ((event: Event) => void) | null,
};

const mockIDBDatabase = {
  transaction: vi.fn().mockReturnValue(mockIDBTransaction),
  createObjectStore: vi.fn().mockReturnValue(mockIDBObjectStore),
  objectStoreNames: {
    contains: vi.fn().mockReturnValue(false),
  },
};

const mockIDBOpenDBRequest = {
  ...mockIDBRequest,
  onupgradeneeded: null as ((event: IDBVersionChangeEvent) => void) | null,
};

// Mock indexedDB
Object.defineProperty(window, 'indexedDB', {
  value: {
    open: vi.fn().mockReturnValue(mockIDBOpenDBRequest),
  },
  writable: true,
});

// Helper to simulate successful IDB operations
export const simulateIDBSuccess = (result: any = null) => {
  setTimeout(() => {
    if (mockIDBRequest.onsuccess) {
      mockIDBRequest.result = result;
      mockIDBRequest.onsuccess(new Event('success'));
    }
  }, 0);
};

// Helper to simulate IDB errors
export const simulateIDBError = (error: any = new Error('IDB Error')) => {
  setTimeout(() => {
    if (mockIDBRequest.onerror) {
      mockIDBRequest.error = error;
      mockIDBRequest.onerror(new Event('error'));
    }
  }, 0);
};