import { app, BrowserWindow, ipcMain } from 'electron';
import DatabaseService from './database.js';
import { autoUpdater } from 'electron-updater';
import CrashHandler from './crashHandler.js';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;
let dbService: DatabaseService;
let crashHandler: CrashHandler;

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
  });

  if (isDev) {
    // In development, load from Vite dev server
    await mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the built files
    await mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
};

const setupDatabaseIPC = () => {
  // Database IPC handlers
  ipcMain.handle('db:getNotes', () => {
    return dbService.getNotes();
  });

  ipcMain.handle('db:getNote', (_, id: string) => {
    return dbService.getNote(id);
  });

  ipcMain.handle('db:createNote', (_, note) => {
    dbService.createNote(note);
    return true;
  });

  ipcMain.handle('db:updateNote', (_, id: string, updates) => {
    dbService.updateNote(id, updates);
    return true;
  });

  ipcMain.handle('db:deleteNote', (_, id: string) => {
    dbService.deleteNote(id);
    return true;
  });

  ipcMain.handle('db:getShelves', () => {
    return dbService.getShelves();
  });

  ipcMain.handle('db:getShelf', (_, id: string) => {
    return dbService.getShelf(id);
  });

  ipcMain.handle('db:createShelf', (_, shelf) => {
    dbService.createShelf(shelf);
    return true;
  });

  ipcMain.handle('db:updateShelf', (_, id: string, updates) => {
    dbService.updateShelf(id, updates);
    return true;
  });

  ipcMain.handle('db:deleteShelf', (_, id: string) => {
    dbService.deleteShelf(id);
    return true;
  });

  ipcMain.handle('db:addNoteToShelf', (_, shelfId: string, noteId: string) => {
    dbService.addNoteToShelf(shelfId, noteId);
    return true;
  });

  ipcMain.handle('db:removeNoteFromShelf', (_, shelfId: string, noteId: string) => {
    dbService.removeNoteFromShelf(shelfId, noteId);
    return true;
  });

  ipcMain.handle('db:getNotesForShelf', (_, shelfId: string) => {
    return dbService.getNotesForShelf(shelfId);
  });

  ipcMain.handle('db:getShelvesForNote', (_, noteId: string) => {
    return dbService.getShelvesForNote(noteId);
  });
};

const setupAutoUpdater = () => {
  // Auto-updater IPC handlers
  ipcMain.handle('updater:checkForUpdates', () => {
    if (!isDev) {
      autoUpdater.checkForUpdates();
    }
    return true;
  });

  ipcMain.handle('updater:downloadUpdate', () => {
    if (!isDev) {
      autoUpdater.downloadUpdate();
    }
    return true;
  });

  ipcMain.handle('updater:installUpdate', () => {
    if (!isDev) {
      autoUpdater.quitAndInstall();
    }
    return true;
  });

  // Auto-updater events
  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for update...');
    if (mainWindow) {
      mainWindow.webContents.send('updater:checking-for-update');
    }
  });

  autoUpdater.on('update-available', (info) => {
    console.log('Update available.');
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-available', info);
    }
  });

  autoUpdater.on('update-not-available', (info) => {
    console.log('Update not available.');
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-not-available', info);
    }
  });

  autoUpdater.on('error', (err) => {
    console.log('Error in auto-updater. ' + err);
    if (mainWindow) {
      mainWindow.webContents.send('updater:error', err.message);
    }
  });

  autoUpdater.on('download-progress', (progressObj) => {
    let log_message = "Download speed: " + progressObj.bytesPerSecond;
    log_message = log_message + ' - Downloaded ' + progressObj.percent + '%';
    log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')';
    console.log(log_message);
    if (mainWindow) {
      mainWindow.webContents.send('updater:download-progress', progressObj);
    }
  });

  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded');
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-downloaded', info);
    }
  });
};

app.whenReady().then(async () => {
  // Initialize crash handler
  crashHandler = new CrashHandler();

  // Initialize database service
  dbService = new DatabaseService();

  // Set up IPC handlers for database operations
  setupDatabaseIPC();

  // Set up auto-updater
  setupAutoUpdater();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (dbService) {
      dbService.close();
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  if (dbService) {
    dbService.close();
  }
});

// Example IPC handler
ipcMain.handle('ping', () => 'pong');

// Database IPC handlers
ipcMain.handle('db:getNotes', () => {
  return dbService.getNotes();
});

ipcMain.handle('db:getNote', (_, id: string) => {
  return dbService.getNote(id);
});

ipcMain.handle('db:createNote', (_, note) => {
  dbService.createNote(note);
  return true;
});

ipcMain.handle('db:updateNote', (_, id: string, updates) => {
  dbService.updateNote(id, updates);
  return true;
});

ipcMain.handle('db:deleteNote', (_, id: string) => {
  dbService.deleteNote(id);
  return true;
});

ipcMain.handle('db:getShelves', () => {
  return dbService.getShelves();
});

ipcMain.handle('db:getShelf', (_, id: string) => {
  return dbService.getShelf(id);
});

ipcMain.handle('db:createShelf', (_, shelf) => {
  dbService.createShelf(shelf);
  return true;
});

ipcMain.handle('db:updateShelf', (_, id: string, updates) => {
  dbService.updateShelf(id, updates);
  return true;
});

ipcMain.handle('db:deleteShelf', (_, id: string) => {
  dbService.deleteShelf(id);
  return true;
});

ipcMain.handle('db:addNoteToShelf', (_, shelfId: string, noteId: string) => {
  dbService.addNoteToShelf(shelfId, noteId);
  return true;
});

ipcMain.handle('db:removeNoteFromShelf', (_, shelfId: string, noteId: string) => {
  dbService.removeNoteFromShelf(shelfId, noteId);
  return true;
});

ipcMain.handle('db:getNotesForShelf', (_, shelfId: string) => {
  return dbService.getNotesForShelf(shelfId);
});

ipcMain.handle('db:getShelvesForNote', (_, noteId: string) => {
  return dbService.getShelvesForNote(noteId);
});

// Auto-updater IPC handlers
ipcMain.handle('updater:checkForUpdates', () => {
  if (!isDev) {
    autoUpdater.checkForUpdates();
  }
  return true;
});

ipcMain.handle('updater:downloadUpdate', () => {
  if (!isDev) {
    autoUpdater.downloadUpdate();
  }
  return true;
});

ipcMain.handle('updater:installUpdate', () => {
  if (!isDev) {
    autoUpdater.quitAndInstall();
  }
  return true;
});

// Auto-updater events
autoUpdater.on('checking-for-update', () => {
  console.log('Checking for update...');
  if (mainWindow) {
    mainWindow.webContents.send('updater:checking-for-update');
  }
});

autoUpdater.on('update-available', (info) => {
  console.log('Update available.');
  if (mainWindow) {
    mainWindow.webContents.send('updater:update-available', info);
  }
});

autoUpdater.on('update-not-available', (info) => {
  console.log('Update not available.');
  if (mainWindow) {
    mainWindow.webContents.send('updater:update-not-available', info);
  }
});

autoUpdater.on('error', (err) => {
  console.log('Error in auto-updater. ' + err);
  if (mainWindow) {
    mainWindow.webContents.send('updater:error', err.message);
  }
});

autoUpdater.on('download-progress', (progressObj) => {
  let log_message = "Download speed: " + progressObj.bytesPerSecond;
  log_message = log_message + ' - Downloaded ' + progressObj.percent + '%';
  log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')';
  console.log(log_message);
  if (mainWindow) {
    mainWindow.webContents.send('updater:download-progress', progressObj);
  }
});

autoUpdater.on('update-downloaded', (info) => {
  console.log('Update downloaded');
  if (mainWindow) {
    mainWindow.webContents.send('updater:update-downloaded', info);
  }
});
