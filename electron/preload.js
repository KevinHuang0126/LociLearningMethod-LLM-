var _a;
import { contextBridge, ipcRenderer } from 'electron';
// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    ping: function () { return ipcRenderer.invoke('ping'); },
    // Database API
    db: {
        // Note operations
        getNotes: function () { return ipcRenderer.invoke('db:getNotes'); },
        getNote: function (id) { return ipcRenderer.invoke('db:getNote', id); },
        createNote: function (note) { return ipcRenderer.invoke('db:createNote', note); },
        updateNote: function (id, updates) { return ipcRenderer.invoke('db:updateNote', id, updates); },
        deleteNote: function (id) { return ipcRenderer.invoke('db:deleteNote', id); },
        // Shelf operations
        getShelves: function () { return ipcRenderer.invoke('db:getShelves'); },
        getShelf: function (id) { return ipcRenderer.invoke('db:getShelf', id); },
        createShelf: function (shelf) { return ipcRenderer.invoke('db:createShelf', shelf); },
        updateShelf: function (id, updates) { return ipcRenderer.invoke('db:updateShelf', id, updates); },
        deleteShelf: function (id) { return ipcRenderer.invoke('db:deleteShelf', id); },
        // Shelf-Note relationships
        addNoteToShelf: function (shelfId, noteId) { return ipcRenderer.invoke('db:addNoteToShelf', shelfId, noteId); },
        removeNoteFromShelf: function (shelfId, noteId) { return ipcRenderer.invoke('db:removeNoteFromShelf', shelfId, noteId); },
        getNotesForShelf: function (shelfId) { return ipcRenderer.invoke('db:getNotesForShelf', shelfId); },
        getShelvesForNote: function (noteId) { return ipcRenderer.invoke('db:getShelvesForNote', noteId); },
    },
    // Claude API
    claude: {
        sendMessage: function (apiKey, userQuery) { return ipcRenderer.invoke('claude:sendMessage', { apiKey: apiKey, userQuery: userQuery }); },
    },
    // Auto-updater API
    updater: {
        checkForUpdates: function () { return ipcRenderer.invoke('updater:checkForUpdates'); },
        downloadUpdate: function () { return ipcRenderer.invoke('updater:downloadUpdate'); },
        installUpdate: function () { return ipcRenderer.invoke('updater:installUpdate'); },
        // Event listeners
        onCheckingForUpdate: function (callback) { return ipcRenderer.on('updater:checking-for-update', callback); },
        onUpdateAvailable: function (callback) { return ipcRenderer.on('updater:update-available', function (_, info) { return callback(info); }); },
        onUpdateNotAvailable: function (callback) { return ipcRenderer.on('updater:update-not-available', function (_, info) { return callback(info); }); },
        onError: function (callback) { return ipcRenderer.on('updater:error', function (_, error) { return callback(error); }); },
        onDownloadProgress: function (callback) { return ipcRenderer.on('updater:download-progress', function (_, progress) { return callback(progress); }); },
        onUpdateDownloaded: function (callback) { return ipcRenderer.on('updater:update-downloaded', function (_, info) { return callback(info); }); },
        // Remove listeners
        removeAllListeners: function () {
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
(_a = globalThis.window) === null || _a === void 0 ? void 0 : _a.addEventListener('DOMContentLoaded', function () {
    var replaceText = function (selector, text) {
        var _a;
        var element = (_a = globalThis.document) === null || _a === void 0 ? void 0 : _a.getElementById(selector);
        if (element) {
            element.textContent = text;
        }
    };
    for (var _i = 0, _a = ['chrome', 'node', 'electron']; _i < _a.length; _i++) {
        var dependency = _a[_i];
        var version = process.versions[dependency];
        if (version) {
            replaceText("".concat(dependency, "-version"), version);
        }
    }
});
