import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';
import { fileURLToPath } from 'url';

export interface DatabaseNote {
  id: string;
  title: string;
  content: string;
  tags: string;
  position_x: number;
  position_y: number;
  position_z: number;
  created_at: string;
  updated_at: string;
}

export interface DatabaseShelf {
  id: string;
  name: string;
  position_x: number;
  position_y: number;
  position_z: number;
  rotation_x: number;
  rotation_y: number;
  rotation_z: number;
}

export interface DatabaseShelfNote {
  shelf_id: string;
  note_id: string;
}

class DatabaseService {
  private db: Database.Database;

  constructor() {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'loci-notes.db');
    
    this.db = new Database(dbPath);
    this.initializeTables();
  }

  private initializeTables() {
    // Create notes table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        tags TEXT NOT NULL DEFAULT '',
        position_x REAL NOT NULL DEFAULT 0,
        position_y REAL NOT NULL DEFAULT 0,
        position_z REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    // Create shelves table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS shelves (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        position_x REAL NOT NULL DEFAULT 0,
        position_y REAL NOT NULL DEFAULT 0,
        position_z REAL NOT NULL DEFAULT 0,
        rotation_x REAL NOT NULL DEFAULT 0,
        rotation_y REAL NOT NULL DEFAULT 0,
        rotation_z REAL NOT NULL DEFAULT 0
      )
    `);

    // Create shelf_notes junction table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS shelf_notes (
        shelf_id TEXT NOT NULL,
        note_id TEXT NOT NULL,
        PRIMARY KEY (shelf_id, note_id),
        FOREIGN KEY (shelf_id) REFERENCES shelves(id) ON DELETE CASCADE,
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
      )
    `);

    // Create default shelf if none exists
    const shelfCount = this.db.prepare('SELECT COUNT(*) as count FROM shelves').get() as { count: number };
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
  }

  // Note operations
  createNote(note: DatabaseNote): void {
    const stmt = this.db.prepare(`
      INSERT INTO notes (id, title, content, tags, position_x, position_y, position_z, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      note.id,
      note.title,
      note.content,
      note.tags,
      note.position_x,
      note.position_y,
      note.position_z,
      note.created_at,
      note.updated_at
    );
  }

  updateNote(id: string, updates: Partial<DatabaseNote>): void {
    const fields = Object.keys(updates).filter(key => key !== 'id');
    if (fields.length === 0) return;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updates[field as keyof DatabaseNote]);
    values.push(id);

    const stmt = this.db.prepare(`UPDATE notes SET ${setClause} WHERE id = ?`);
    stmt.run(...values);
  }

  deleteNote(id: string): void {
    const stmt = this.db.prepare('DELETE FROM notes WHERE id = ?');
    stmt.run(id);
  }

  getNotes(): DatabaseNote[] {
    const stmt = this.db.prepare('SELECT * FROM notes ORDER BY updated_at DESC');
    return stmt.all() as DatabaseNote[];
  }

  getNote(id: string): DatabaseNote | null {
    const stmt = this.db.prepare('SELECT * FROM notes WHERE id = ?');
    return (stmt.get(id) as DatabaseNote) || null;
  }

  // Shelf operations
  createShelf(shelf: DatabaseShelf): void {
    const stmt = this.db.prepare(`
      INSERT INTO shelves (id, name, position_x, position_y, position_z, rotation_x, rotation_y, rotation_z)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      shelf.id,
      shelf.name,
      shelf.position_x,
      shelf.position_y,
      shelf.position_z,
      shelf.rotation_x,
      shelf.rotation_y,
      shelf.rotation_z
    );
  }

  updateShelf(id: string, updates: Partial<DatabaseShelf>): void {
    const fields = Object.keys(updates).filter(key => key !== 'id');
    if (fields.length === 0) return;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updates[field as keyof DatabaseShelf]);
    values.push(id);

    const stmt = this.db.prepare(`UPDATE shelves SET ${setClause} WHERE id = ?`);
    stmt.run(...values);
  }

  deleteShelf(id: string): void {
    const stmt = this.db.prepare('DELETE FROM shelves WHERE id = ?');
    stmt.run(id);
  }

  getShelves(): DatabaseShelf[] {
    const stmt = this.db.prepare('SELECT * FROM shelves');
    return stmt.all() as DatabaseShelf[];
  }

  getShelf(id: string): DatabaseShelf | null {
    const stmt = this.db.prepare('SELECT * FROM shelves WHERE id = ?');
    return (stmt.get(id) as DatabaseShelf) || null;
  }

  // Shelf-Note relationship operations
  addNoteToShelf(shelfId: string, noteId: string): void {
    const stmt = this.db.prepare('INSERT OR IGNORE INTO shelf_notes (shelf_id, note_id) VALUES (?, ?)');
    stmt.run(shelfId, noteId);
  }

  removeNoteFromShelf(shelfId: string, noteId: string): void {
    const stmt = this.db.prepare('DELETE FROM shelf_notes WHERE shelf_id = ? AND note_id = ?');
    stmt.run(shelfId, noteId);
  }

  getNotesForShelf(shelfId: string): DatabaseNote[] {
    const stmt = this.db.prepare(`
      SELECT n.* FROM notes n
      JOIN shelf_notes sn ON n.id = sn.note_id
      WHERE sn.shelf_id = ?
      ORDER BY n.updated_at DESC
    `);
    return stmt.all(shelfId) as DatabaseNote[];
  }

  getShelvesForNote(noteId: string): DatabaseShelf[] {
    const stmt = this.db.prepare(`
      SELECT s.* FROM shelves s
      JOIN shelf_notes sn ON s.id = sn.shelf_id
      WHERE sn.note_id = ?
    `);
    return stmt.all(noteId) as DatabaseShelf[];
  }

  // Utility methods
  close(): void {
    this.db.close();
  }

  backup(backupPath: string): void {
    this.db.backup(backupPath);
  }
}

export default DatabaseService;
