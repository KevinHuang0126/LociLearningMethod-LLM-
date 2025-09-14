import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';
var DatabaseService = /** @class */ (function () {
    function DatabaseService() {
        var userDataPath = app.getPath('userData');
        var dbPath = path.join(userDataPath, 'loci-notes.db');
        this.db = new Database(dbPath);
        this.initializeTables();
    }
    DatabaseService.prototype.initializeTables = function () {
        // Create notes table
        this.db.exec("\n      CREATE TABLE IF NOT EXISTS notes (\n        id TEXT PRIMARY KEY,\n        title TEXT NOT NULL,\n        content TEXT NOT NULL DEFAULT '',\n        tags TEXT NOT NULL DEFAULT '',\n        position_x REAL NOT NULL DEFAULT 0,\n        position_y REAL NOT NULL DEFAULT 0,\n        position_z REAL NOT NULL DEFAULT 0,\n        created_at TEXT NOT NULL,\n        updated_at TEXT NOT NULL\n      )\n    ");
        // Create shelves table
        this.db.exec("\n      CREATE TABLE IF NOT EXISTS shelves (\n        id TEXT PRIMARY KEY,\n        name TEXT NOT NULL,\n        position_x REAL NOT NULL DEFAULT 0,\n        position_y REAL NOT NULL DEFAULT 0,\n        position_z REAL NOT NULL DEFAULT 0,\n        rotation_x REAL NOT NULL DEFAULT 0,\n        rotation_y REAL NOT NULL DEFAULT 0,\n        rotation_z REAL NOT NULL DEFAULT 0\n      )\n    ");
        // Create shelf_notes junction table
        this.db.exec("\n      CREATE TABLE IF NOT EXISTS shelf_notes (\n        shelf_id TEXT NOT NULL,\n        note_id TEXT NOT NULL,\n        PRIMARY KEY (shelf_id, note_id),\n        FOREIGN KEY (shelf_id) REFERENCES shelves(id) ON DELETE CASCADE,\n        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE\n      )\n    ");
        // Create default shelf if none exists
        var shelfCount = this.db.prepare('SELECT COUNT(*) as count FROM shelves').get();
        if (shelfCount.count === 0) {
            this.createShelf({
                id: 'default-shelf',
                name: 'My First Shelf',
                position_x: 0,
                position_y: 0,
                position_z: 0,
                rotation_x: 0,
                rotation_y: 0,
                rotation_z: 0,
            });
        }
    };
    // Note operations
    DatabaseService.prototype.createNote = function (note) {
        var stmt = this.db.prepare("\n      INSERT INTO notes (id, title, content, tags, position_x, position_y, position_z, created_at, updated_at)\n      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\n    ");
        stmt.run(note.id, note.title, note.content, note.tags, note.position_x, note.position_y, note.position_z, note.created_at, note.updated_at);
    };
    DatabaseService.prototype.updateNote = function (id, updates) {
        var fields = Object.keys(updates).filter(function (key) { return key !== 'id'; });
        if (fields.length === 0)
            return;
        var setClause = fields.map(function (field) { return "".concat(field, " = ?"); }).join(', ');
        var values = fields.map(function (field) { return updates[field]; });
        values.push(id);
        var stmt = this.db.prepare("UPDATE notes SET ".concat(setClause, " WHERE id = ?"));
        stmt.run.apply(stmt, values);
    };
    DatabaseService.prototype.deleteNote = function (id) {
        var stmt = this.db.prepare('DELETE FROM notes WHERE id = ?');
        stmt.run(id);
    };
    DatabaseService.prototype.getNotes = function () {
        var stmt = this.db.prepare('SELECT * FROM notes ORDER BY updated_at DESC');
        return stmt.all();
    };
    DatabaseService.prototype.getNote = function (id) {
        var stmt = this.db.prepare('SELECT * FROM notes WHERE id = ?');
        return stmt.get(id) || null;
    };
    // Shelf operations
    DatabaseService.prototype.createShelf = function (shelf) {
        var stmt = this.db.prepare("\n      INSERT INTO shelves (id, name, position_x, position_y, position_z, rotation_x, rotation_y, rotation_z)\n      VALUES (?, ?, ?, ?, ?, ?, ?, ?)\n    ");
        stmt.run(shelf.id, shelf.name, shelf.position_x, shelf.position_y, shelf.position_z, shelf.rotation_x, shelf.rotation_y, shelf.rotation_z);
    };
    DatabaseService.prototype.updateShelf = function (id, updates) {
        var fields = Object.keys(updates).filter(function (key) { return key !== 'id'; });
        if (fields.length === 0)
            return;
        var setClause = fields.map(function (field) { return "".concat(field, " = ?"); }).join(', ');
        var values = fields.map(function (field) { return updates[field]; });
        values.push(id);
        var stmt = this.db.prepare("UPDATE shelves SET ".concat(setClause, " WHERE id = ?"));
        stmt.run.apply(stmt, values);
    };
    DatabaseService.prototype.deleteShelf = function (id) {
        var stmt = this.db.prepare('DELETE FROM shelves WHERE id = ?');
        stmt.run(id);
    };
    DatabaseService.prototype.getShelves = function () {
        var stmt = this.db.prepare('SELECT * FROM shelves');
        return stmt.all();
    };
    DatabaseService.prototype.getShelf = function (id) {
        var stmt = this.db.prepare('SELECT * FROM shelves WHERE id = ?');
        return stmt.get(id) || null;
    };
    // Shelf-Note relationship operations
    DatabaseService.prototype.addNoteToShelf = function (shelfId, noteId) {
        var stmt = this.db.prepare('INSERT OR IGNORE INTO shelf_notes (shelf_id, note_id) VALUES (?, ?)');
        stmt.run(shelfId, noteId);
    };
    DatabaseService.prototype.removeNoteFromShelf = function (shelfId, noteId) {
        var stmt = this.db.prepare('DELETE FROM shelf_notes WHERE shelf_id = ? AND note_id = ?');
        stmt.run(shelfId, noteId);
    };
    DatabaseService.prototype.getNotesForShelf = function (shelfId) {
        var stmt = this.db.prepare("\n      SELECT n.* FROM notes n\n      JOIN shelf_notes sn ON n.id = sn.note_id\n      WHERE sn.shelf_id = ?\n      ORDER BY n.updated_at DESC\n    ");
        return stmt.all(shelfId);
    };
    DatabaseService.prototype.getShelvesForNote = function (noteId) {
        var stmt = this.db.prepare("\n      SELECT s.* FROM shelves s\n      JOIN shelf_notes sn ON s.id = sn.shelf_id\n      WHERE sn.note_id = ?\n    ");
        return stmt.all(noteId);
    };
    // Utility methods
    DatabaseService.prototype.close = function () {
        this.db.close();
    };
    DatabaseService.prototype.backup = function (backupPath) {
        this.db.backup(backupPath);
    };
    return DatabaseService;
}());
export default DatabaseService;
