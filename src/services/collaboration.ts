import * as Y from 'yjs';

export interface CollaborativeNote {
  id: string;
  title: Y.Text;
  content: Y.Text;
  tags: Y.Array<string>;
  position: Y.Map<number>;
  metadata: Y.Map<any>;
}

export class CollaborationService {
  private ydoc: Y.Doc;
  private notes: Y.Map<Y.Map<any>>;
  private shelves: Y.Map<Y.Map<any>>;
  private isConnected: boolean = false;

  constructor() {
    this.ydoc = new Y.Doc();
    this.notes = this.ydoc.getMap('notes');
    this.shelves = this.ydoc.getMap('shelves');
    
    // Set up change listeners
    this.setupChangeListeners();
  }

  private setupChangeListeners() {
    // Listen for changes to notes
    this.notes.observe((event) => {
      console.log('Notes changed:', event);
      // Emit custom events for UI updates
      this.emitChange('notes', event);
    });

    // Listen for changes to shelves
    this.shelves.observe((event) => {
      console.log('Shelves changed:', event);
      this.emitChange('shelves', event);
    });
  }

  private emitChange(type: string, event: any) {
    // Emit custom events that can be listened to by the UI
    window.dispatchEvent(new CustomEvent(`yjs:${type}:changed`, { detail: event }));
  }

  // Note operations
  createNote(noteId: string, initialData: {
    title: string;
    content: string;
    tags: string[];
    position: { x: number; y: number; z: number };
  }): void {
    const noteMap = new Y.Map();
    
    // Create Y.Text for collaborative editing
    const titleText = new Y.Text();
    titleText.insert(0, initialData.title);
    
    const contentText = new Y.Text();
    contentText.insert(0, initialData.content);
    
    // Create Y.Array for tags
    const tagsArray = new Y.Array();
    tagsArray.insert(0, initialData.tags);
    
    // Create Y.Map for position
    const positionMap = new Y.Map();
    positionMap.set('x', initialData.position.x);
    positionMap.set('y', initialData.position.y);
    positionMap.set('z', initialData.position.z);
    
    // Create metadata map
    const metadataMap = new Y.Map();
    metadataMap.set('createdAt', new Date().toISOString());
    metadataMap.set('updatedAt', new Date().toISOString());
    
    // Set all properties on the note
    noteMap.set('title', titleText);
    noteMap.set('content', contentText);
    noteMap.set('tags', tagsArray);
    noteMap.set('position', positionMap);
    noteMap.set('metadata', metadataMap);
    
    // Add to notes collection
    this.notes.set(noteId, noteMap);
  }

  getNote(noteId: string): CollaborativeNote | null {
    const noteMap = this.notes.get(noteId);
    if (!noteMap) return null;

    return {
      id: noteId,
      title: noteMap.get('title') as Y.Text,
      content: noteMap.get('content') as Y.Text,
      tags: noteMap.get('tags') as Y.Array<string>,
      position: noteMap.get('position') as Y.Map<number>,
      metadata: noteMap.get('metadata') as Y.Map<any>,
    };
  }

  updateNoteTitle(noteId: string, newTitle: string): void {
    const note = this.getNote(noteId);
    if (note) {
      // Clear and insert new title
      note.title.delete(0, note.title.length);
      note.title.insert(0, newTitle);
      
      // Update metadata
      note.metadata.set('updatedAt', new Date().toISOString());
    }
  }

  updateNoteContent(noteId: string, newContent: string): void {
    const note = this.getNote(noteId);
    if (note) {
      // Clear and insert new content
      note.content.delete(0, note.content.length);
      note.content.insert(0, newContent);
      
      // Update metadata
      note.metadata.set('updatedAt', new Date().toISOString());
    }
  }

  updateNotePosition(noteId: string, position: { x: number; y: number; z: number }): void {
    const note = this.getNote(noteId);
    if (note) {
      note.position.set('x', position.x);
      note.position.set('y', position.y);
      note.position.set('z', position.z);
      
      // Update metadata
      note.metadata.set('updatedAt', new Date().toISOString());
    }
  }

  deleteNote(noteId: string): void {
    this.notes.delete(noteId);
  }

  // Shelf operations
  createShelf(shelfId: string, initialData: {
    name: string;
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    notes: string[];
  }): void {
    const shelfMap = new Y.Map();
    
    // Create Y.Text for name
    const nameText = new Y.Text();
    nameText.insert(0, initialData.name);
    
    // Create Y.Maps for position and rotation
    const positionMap = new Y.Map();
    positionMap.set('x', initialData.position.x);
    positionMap.set('y', initialData.position.y);
    positionMap.set('z', initialData.position.z);
    
    const rotationMap = new Y.Map();
    rotationMap.set('x', initialData.rotation.x);
    rotationMap.set('y', initialData.rotation.y);
    rotationMap.set('z', initialData.rotation.z);
    
    // Create Y.Array for notes
    const notesArray = new Y.Array();
    notesArray.insert(0, initialData.notes);
    
    // Set properties
    shelfMap.set('name', nameText);
    shelfMap.set('position', positionMap);
    shelfMap.set('rotation', rotationMap);
    shelfMap.set('notes', notesArray);
    
    // Add to shelves collection
    this.shelves.set(shelfId, shelfMap);
  }

  getShelf(shelfId: string): any {
    const shelfMap = this.shelves.get(shelfId);
    if (!shelfMap) return null;

    return {
      id: shelfId,
      name: shelfMap.get('name') as Y.Text,
      position: shelfMap.get('position') as Y.Map<number>,
      rotation: shelfMap.get('rotation') as Y.Map<number>,
      notes: shelfMap.get('notes') as Y.Array<string>,
    };
  }

  // Get all notes as plain objects for UI consumption
  getAllNotesAsObjects(): any[] {
    const notes: any[] = [];
    this.notes.forEach((noteMap, noteId) => {
      const title = noteMap.get('title') as Y.Text;
      const content = noteMap.get('content') as Y.Text;
      const tags = noteMap.get('tags') as Y.Array<string>;
      const position = noteMap.get('position') as Y.Map<number>;
      const metadata = noteMap.get('metadata') as Y.Map<any>;
      
      notes.push({
        id: noteId,
        title: title.toString(),
        content: content.toString(),
        tags: tags.toArray(),
        position: {
          x: position.get('x') || 0,
          y: position.get('y') || 0,
          z: position.get('z') || 0,
        },
        createdAt: new Date(metadata.get('createdAt')),
        updatedAt: new Date(metadata.get('updatedAt')),
      });
    });
    return notes;
  }

  // Get all shelves as plain objects for UI consumption
  getAllShelvesAsObjects(): any[] {
    const shelves: any[] = [];
    this.shelves.forEach((shelfMap, shelfId) => {
      const name = shelfMap.get('name') as Y.Text;
      const position = shelfMap.get('position') as Y.Map<number>;
      const rotation = shelfMap.get('rotation') as Y.Map<number>;
      const notes = shelfMap.get('notes') as Y.Array<string>;
      
      shelves.push({
        id: shelfId,
        name: name.toString(),
        position: {
          x: position.get('x') || 0,
          y: position.get('y') || 0,
          z: position.get('z') || 0,
        },
        rotation: {
          x: rotation.get('x') || 0,
          y: rotation.get('y') || 0,
          z: rotation.get('z') || 0,
        },
        notes: notes.toArray(),
      });
    });
    return shelves;
  }

  // Synchronization methods
  getDocumentState(): Uint8Array {
    return Y.encodeStateAsUpdate(this.ydoc);
  }

  applyDocumentUpdate(update: Uint8Array): void {
    Y.applyUpdate(this.ydoc, update);
  }

  // Connection status
  setConnectionStatus(connected: boolean): void {
    this.isConnected = connected;
    window.dispatchEvent(new CustomEvent('yjs:connection:changed', { 
      detail: { connected } 
    }));
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  // Cleanup
  destroy(): void {
    this.ydoc.destroy();
  }
}

// Singleton instance
export const collaborationService = new CollaborationService();
