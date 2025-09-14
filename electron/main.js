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
import fetch from 'node-fetch';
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
var setupClaudeAPI = function () {
    // Claude API IPC handler with full database access
    ipcMain.handle('claude:sendMessage', function (_1, _a) { return __awaiter(void 0, [_1, _a], void 0, function (_, _b) {
        var modelOptions, allNotes, allShelves, libraryContext, _i, allShelves_1, shelf, shelfNotes, systemPrompt, messages, _c, modelOptions_1, model, response, data, errorData, error_1;
        var apiKey = _b.apiKey, userQuery = _b.userQuery;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    modelOptions = [
                        'claude-3-5-sonnet-20241022',
                        'claude-3-5-sonnet-20240620',
                        'claude-3-sonnet-20240229',
                        'claude-3-haiku-20240307',
                        'claude-3-opus-20240229'
                    ];
                    allNotes = dbService.getNotes();
                    allShelves = dbService.getShelves();
                    // Debug logging
                    console.log('Database query results:');
                    console.log("Found ".concat(allNotes.length, " notes:"), allNotes.map(function (n) { return n.title; }));
                    console.log("Found ".concat(allShelves.length, " shelves:"), allShelves.map(function (s) { return s.name; }));
                    libraryContext = "# Complete Library Overview\n\n";
                    // Shelves information
                    libraryContext += "## Shelves (".concat(allShelves.length, " total):\n");
                    for (_i = 0, allShelves_1 = allShelves; _i < allShelves_1.length; _i++) {
                        shelf = allShelves_1[_i];
                        shelfNotes = dbService.getNotesForShelf(shelf.id);
                        libraryContext += "- **".concat(shelf.name, "** (").concat(shelfNotes.length, " notes)\n");
                        if (shelfNotes.length > 0) {
                            libraryContext += "  Notes: ".concat(shelfNotes.map(function (note) { return "\"".concat(note.title, "\""); }).join(', '), "\n");
                        }
                    }
                    // All notes with full content
                    libraryContext += "\n## All Notes (".concat(allNotes.length, " total):\n");
                    allNotes.forEach(function (note) {
                        var createdDate = note.created_at ? new Date(note.created_at) : new Date();
                        var tags = note.tags ? note.tags.split(',').filter(function (tag) { return tag.trim(); }) : [];
                        libraryContext += "\n### \"".concat(note.title, "\"\n");
                        libraryContext += "- **Tags:** ".concat(tags.length > 0 ? tags.join(', ') : 'None', "\n");
                        libraryContext += "- **Created:** ".concat(createdDate.toLocaleDateString(), "\n");
                        libraryContext += "- **Full Content:**\n".concat(note.content, "\n");
                    });
                    console.log('Library context being sent to Claude:', libraryContext.substring(0, 500) + '...');
                    systemPrompt = "You are a knowledgeable and helpful librarian in a 3D virtual library called \"Loci Learning Method\". You have complete access to all the notes and information in this library. Your role is to:\n\n1. **Help users find information** - Search through notes and suggest relevant content\n2. **Organize knowledge** - Recommend how to categorize and tag notes\n3. **Provide insights** - Make connections between different notes and concepts\n4. **Assist with learning** - Help users understand and remember information using the Method of Loci\n5. **Maintain the library** - Suggest improvements to organization and structure\n\n**Current Complete Library State:**\n".concat(libraryContext, "\n\n**Your personality:**\n- Friendly, knowledgeable, and patient\n- Enthusiastic about learning and knowledge organization\n- Helpful in making connections between ideas\n- Supportive of the user's learning journey\n\n**Guidelines:**\n- Always reference specific notes when relevant\n- Suggest connections between different notes\n- Recommend tagging strategies for better organization\n- Help with the spatial memory aspects of the Method of Loci\n- Be concise but thorough in your responses\n- If you don't have enough information, ask clarifying questions\n- **IMPORTANT: Keep responses to 2 paragraphs maximum. Be concise and focused.**\n\nRemember: You have access to the full content of all notes in the library, so you can provide detailed and specific assistance. Always limit your response to 2 paragraphs or less.");
                    messages = [
                        {
                            role: 'user',
                            content: systemPrompt
                        },
                        {
                            role: 'user',
                            content: userQuery
                        }
                    ];
                    _c = 0, modelOptions_1 = modelOptions;
                    _d.label = 1;
                case 1:
                    if (!(_c < modelOptions_1.length)) return [3 /*break*/, 11];
                    model = modelOptions_1[_c];
                    _d.label = 2;
                case 2:
                    _d.trys.push([2, 9, , 10]);
                    console.log("Trying model: ".concat(model));
                    return [4 /*yield*/, fetch('https://api.anthropic.com/v1/messages', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'x-api-key': apiKey,
                                'anthropic-version': '2023-06-01'
                            },
                            body: JSON.stringify({
                                model: model,
                                max_tokens: 1000,
                                messages: messages
                            })
                        })];
                case 3:
                    response = _d.sent();
                    if (!response.ok) return [3 /*break*/, 5];
                    console.log("Successfully using model: ".concat(model));
                    return [4 /*yield*/, response.json()];
                case 4:
                    data = _d.sent();
                    return [2 /*return*/, data];
                case 5:
                    if (!(response.status === 404)) return [3 /*break*/, 6];
                    console.log("Model ".concat(model, " not available, trying next..."));
                    return [3 /*break*/, 10];
                case 6: return [4 /*yield*/, response.json().catch(function () { return ({}); })];
                case 7:
                    errorData = _d.sent();
                    throw new Error("Claude API error: ".concat(response.status, " - ").concat(JSON.stringify(errorData)));
                case 8: return [3 /*break*/, 10];
                case 9:
                    error_1 = _d.sent();
                    if (error_1 instanceof Error && error_1.message.includes('404')) {
                        return [3 /*break*/, 10]; // Try next model
                    }
                    console.error('Error calling Claude API:', error_1);
                    throw error_1;
                case 10:
                    _c++;
                    return [3 /*break*/, 1];
                case 11: throw new Error('No available Claude models found for your API key. Please check your API key permissions.');
            }
        });
    }); });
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
        // Set up Claude API
        setupClaudeAPI();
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
