var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import { app, BrowserWindow, ipcMain } from 'electron';
import DatabaseService from './database.js';
import { autoUpdater } from 'electron-updater';
import CrashHandler from './crashHandler.js';
import * as path from 'path';
import { fileURLToPath } from 'url';
var __dirname = path.dirname(fileURLToPath(import.meta.url));
var isDev = process.env.NODE_ENV === 'development';
var mainWindow = null;
var dbService;
var crashHandler;
var createWindow = function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                mainWindow = new BrowserWindow({
                    width: 1200,
                    height: 800,
                    webPreferences: {
                        nodeIntegration: false,
                        contextIsolation: true,
                        preload: path.join(__dirname, 'preload.js')
                    },
                });
                if (!isDev) return [3 /*break*/, 2];
                // In development, load from Vite dev server
                return [4 /*yield*/, mainWindow.loadURL('http://localhost:3000')];
            case 1:
                // In development, load from Vite dev server
                _a.sent();
                mainWindow.webContents.openDevTools();
                return [3 /*break*/, 4];
            case 2: 
            // In production, load the built files
            return [4 /*yield*/, mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))];
            case 3:
                // In production, load the built files
                _a.sent();
                _a.label = 4;
            case 4: return [2 /*return*/];
        }
    });
}); };
var setupDatabaseIPC = function () {
    // Database IPC handlers
    ipcMain.handle('db:getNotes', function () {
        return dbService.getNotes();
    });
    ipcMain.handle('db:getNote', function (_, id) {
        return dbService.getNote(id);
    });
    ipcMain.handle('db:createNote', function (_, note) {
        dbService.createNote(note);
        return true;
    });
    ipcMain.handle('db:updateNote', function (_, id, updates) {
        dbService.updateNote(id, updates);
        return true;
    });
    ipcMain.handle('db:deleteNote', function (_, id) {
        dbService.deleteNote(id);
        return true;
    });
    ipcMain.handle('db:getShelves', function () {
        return dbService.getShelves();
    });
    ipcMain.handle('db:getShelf', function (_, id) {
        return dbService.getShelf(id);
    });
    ipcMain.handle('db:createShelf', function (_, shelf) {
        dbService.createShelf(shelf);
        return true;
    });
    ipcMain.handle('db:updateShelf', function (_, id, updates) {
        dbService.updateShelf(id, updates);
        return true;
    });
    ipcMain.handle('db:deleteShelf', function (_, id) {
        dbService.deleteShelf(id);
        return true;
    });
    ipcMain.handle('db:addNoteToShelf', function (_, shelfId, noteId) {
        dbService.addNoteToShelf(shelfId, noteId);
        return true;
    });
    ipcMain.handle('db:removeNoteFromShelf', function (_, shelfId, noteId) {
        dbService.removeNoteFromShelf(shelfId, noteId);
        return true;
    });
    ipcMain.handle('db:getNotesForShelf', function (_, shelfId) {
        return dbService.getNotesForShelf(shelfId);
    });
    ipcMain.handle('db:getShelvesForNote', function (_, noteId) {
        return dbService.getShelvesForNote(noteId);
    });
};
var setupAutoUpdater = function () {
    // Auto-updater IPC handlers
    ipcMain.handle('updater:checkForUpdates', function () {
        if (!isDev) {
            autoUpdater.checkForUpdates();
        }
        return true;
    });
    ipcMain.handle('updater:downloadUpdate', function () {
        if (!isDev) {
            autoUpdater.downloadUpdate();
        }
        return true;
    });
    ipcMain.handle('updater:installUpdate', function () {
        if (!isDev) {
            autoUpdater.quitAndInstall();
        }
        return true;
    });
    // Auto-updater events
    autoUpdater.on('checking-for-update', function () {
        console.log('Checking for update...');
        if (mainWindow) {
            mainWindow.webContents.send('updater:checking-for-update');
        }
    });
    autoUpdater.on('update-available', function (info) {
        console.log('Update available.');
        if (mainWindow) {
            mainWindow.webContents.send('updater:update-available', info);
        }
    });
    autoUpdater.on('update-not-available', function (info) {
        console.log('Update not available.');
        if (mainWindow) {
            mainWindow.webContents.send('updater:update-not-available', info);
        }
    });
    autoUpdater.on('error', function (err) {
        console.log('Error in auto-updater. ' + err);
        if (mainWindow) {
            mainWindow.webContents.send('updater:error', err.message);
        }
    });
    autoUpdater.on('download-progress', function (progressObj) {
        var log_message = "Download speed: " + progressObj.bytesPerSecond;
        log_message = log_message + ' - Downloaded ' + progressObj.percent + '%';
        log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')';
        console.log(log_message);
        if (mainWindow) {
            mainWindow.webContents.send('updater:download-progress', progressObj);
        }
    });
    autoUpdater.on('update-downloaded', function (info) {
        console.log('Update downloaded');
        if (mainWindow) {
            mainWindow.webContents.send('updater:update-downloaded', info);
        }
    });
};
app.whenReady().then(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        // Initialize crash handler
        crashHandler = new CrashHandler();
        // Initialize database service
        dbService = new DatabaseService();
        // Set up IPC handlers for database operations
        setupDatabaseIPC();
        // Set up auto-updater
        setupAutoUpdater();
        createWindow();
        app.on('activate', function () {
            if (BrowserWindow.getAllWindows().length === 0) {
                createWindow();
            }
        });
        return [2 /*return*/];
    });
}); });
app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') {
        if (dbService) {
            dbService.close();
        }
        app.quit();
    }
});
app.on('before-quit', function () {
    if (dbService) {
        dbService.close();
    }
});
// Example IPC handler
ipcMain.handle('ping', function () { return 'pong'; });
