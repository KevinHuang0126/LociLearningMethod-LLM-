// Jest setup file for testing environment
import '@testing-library/jest-dom';

// Mock Electron APIs for testing
const mockElectronAPI = {
  ping: jest.fn().mockResolvedValue('pong'),
  db: {
    getNotes: jest.fn().mockResolvedValue([]),
    getNote: jest.fn().mockResolvedValue(null),
    createNote: jest.fn().mockResolvedValue(true),
    updateNote: jest.fn().mockResolvedValue(true),
    deleteNote: jest.fn().mockResolvedValue(true),
    getShelves: jest.fn().mockResolvedValue([]),
    getShelf: jest.fn().mockResolvedValue(null),
    createShelf: jest.fn().mockResolvedValue(true),
    updateShelf: jest.fn().mockResolvedValue(true),
    deleteShelf: jest.fn().mockResolvedValue(true),
    addNoteToShelf: jest.fn().mockResolvedValue(true),
    removeNoteFromShelf: jest.fn().mockResolvedValue(true),
    getNotesForShelf: jest.fn().mockResolvedValue([]),
    getShelvesForNote: jest.fn().mockResolvedValue([]),
  },
  updater: {
    checkForUpdates: jest.fn().mockResolvedValue(true),
    downloadUpdate: jest.fn().mockResolvedValue(true),
    installUpdate: jest.fn().mockResolvedValue(true),
    onCheckingForUpdate: jest.fn(),
    onUpdateAvailable: jest.fn(),
    onUpdateNotAvailable: jest.fn(),
    onError: jest.fn(),
    onDownloadProgress: jest.fn(),
    onUpdateDownloaded: jest.fn(),
    removeAllListeners: jest.fn(),
  },
};

// Mock window.electronAPI
Object.defineProperty(window, 'electronAPI', {
  value: mockElectronAPI,
  writable: true,
});

// Mock crypto.randomUUID for tests
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9),
  },
});

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));
