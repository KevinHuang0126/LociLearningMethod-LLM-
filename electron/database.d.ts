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
declare class DatabaseService {
    private db;
    constructor();
    private initializeTables;
    createNote(note: DatabaseNote): void;
    updateNote(id: string, updates: Partial<DatabaseNote>): void;
    deleteNote(id: string): void;
    getNotes(): DatabaseNote[];
    getNote(id: string): DatabaseNote | null;
    createShelf(shelf: DatabaseShelf): void;
    updateShelf(id: string, updates: Partial<DatabaseShelf>): void;
    deleteShelf(id: string): void;
    getShelves(): DatabaseShelf[];
    getShelf(id: string): DatabaseShelf | null;
    addNoteToShelf(shelfId: string, noteId: string): void;
    removeNoteFromShelf(shelfId: string, noteId: string): void;
    getNotesForShelf(shelfId: string): DatabaseNote[];
    getShelvesForNote(noteId: string): DatabaseShelf[];
    close(): void;
    backup(backupPath: string): void;
}
export default DatabaseService;
