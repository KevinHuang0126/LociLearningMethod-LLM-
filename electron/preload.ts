import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => ipcRenderer.invoke('ping'),
  
  // Database API
  db: {
    // Note operations
    getNotes: () => ipcRenderer.invoke('db:getNotes'),
    getNote: (id: string) => ipcRenderer.invoke('db:getNote', id),
    createNote: (note: any) => ipcRenderer.invoke('db:createNote', note),
    updateNote: (id: string, updates: any) => ipcRenderer.invoke('db:updateNote', id, updates),
    deleteNote: (id: string) => ipcRenderer.invoke('db:deleteNote', id),
    
    // Shelf operations
    getShelves: () => ipcRenderer.invoke('db:getShelves'),
    getShelf: (id: string) => ipcRenderer.invoke('db:getShelf', id),
    createShelf: (shelf: any) => ipcRenderer.invoke('db:createShelf', shelf),
    updateShelf: (id: string, updates: any) => ipcRenderer.invoke('db:updateShelf', id, updates),
    deleteShelf: (id: string) => ipcRenderer.invoke('db:deleteShelf', id),
    
    // Shelf-Note relationships
    addNoteToShelf: (shelfId: string, noteId: string) => ipcRenderer.invoke('db:addNoteToShelf', shelfId, noteId),
    removeNoteFromShelf: (shelfId: string, noteId: string) => ipcRenderer.invoke('db:removeNoteFromShelf', shelfId, noteId),
    getNotesForShelf: (shelfId: string) => ipcRenderer.invoke('db:getNotesForShelf', shelfId),
    getShelvesForNote: (noteId: string) => ipcRenderer.invoke('db:getShelvesForNote', noteId),
  },
  
  // Claude API
  claude: {
    sendMessage: (apiKey: string, userQuery: string) => ipcRenderer.invoke('claude:sendMessage', { apiKey, userQuery }),
  },

  // Auto-updater API
  updater: {
    checkForUpdates: () => ipcRenderer.invoke('updater:checkForUpdates'),
    downloadUpdate: () => ipcRenderer.invoke('updater:downloadUpdate'),
    installUpdate: () => ipcRenderer.invoke('updater:installUpdate'),
    
    // Event listeners
    onCheckingForUpdate: (callback: () => void) => ipcRenderer.on('updater:checking-for-update', callback),
    onUpdateAvailable: (callback: (info: any) => void) => ipcRenderer.on('updater:update-available', (_, info) => callback(info)),
    onUpdateNotAvailable: (callback: (info: any) => void) => ipcRenderer.on('updater:update-not-available', (_, info) => callback(info)),
    onError: (callback: (error: string) => void) => ipcRenderer.on('updater:error', (_, error) => callback(error)),
    onDownloadProgress: (callback: (progress: any) => void) => ipcRenderer.on('updater:download-progress', (_, progress) => callback(progress)),
    onUpdateDownloaded: (callback: (info: any) => void) => ipcRenderer.on('updater:update-downloaded', (_, info) => callback(info)),
    
    // Remove listeners
    removeAllListeners: () => {
      ipcRenderer.removeAllListeners('updater:checking-for-update');
      ipcRenderer.removeAllListeners('updater:update-available');
      ipcRenderer.removeAllListeners('updater:update-not-available');
      ipcRenderer.removeAllListeners('updater:error');
      ipcRenderer.removeAllListeners('updater:download-progress');
      ipcRenderer.removeAllListeners('updater:update-downloaded');
    },
  },
});

// All of the Node.js APIs are available in the preload process.
// It has the same sandbox as a Chrome extension.
(globalThis as any).window?.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector: string, text: string) => {
    const element = (globalThis as any).document?.getElementById(selector);
    if (element) {
      element.textContent = text;
    }
  };

  for (const dependency of ['chrome', 'node', 'electron']) {
    const version = process.versions[dependency as keyof NodeJS.ProcessVersions];
    if (version) {
      replaceText(`${dependency}-version`, version);
    }
  }
});
