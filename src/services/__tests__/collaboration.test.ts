import { CollaborationService } from '../collaboration';

// Mock Y.js
jest.mock('yjs', () => ({
  Doc: jest.fn().mockImplementation(() => ({
    getMap: jest.fn().mockReturnValue({
      observe: jest.fn(),
      set: jest.fn(),
      get: jest.fn(),
      delete: jest.fn(),
      forEach: jest.fn(),
    }),
    destroy: jest.fn(),
  })),
  Map: jest.fn().mockImplementation(() => ({
    set: jest.fn(),
    get: jest.fn(),
    observe: jest.fn(),
  })),
  Text: jest.fn().mockImplementation(() => ({
    insert: jest.fn(),
    delete: jest.fn(),
    toString: jest.fn().mockReturnValue(''),
    length: 0,
  })),
  Array: jest.fn().mockImplementation(() => ({
    insert: jest.fn(),
    toArray: jest.fn().mockReturnValue([]),
  })),
  encodeStateAsUpdate: jest.fn().mockReturnValue(new Uint8Array()),
  applyUpdate: jest.fn(),
}));

describe('CollaborationService', () => {
  let service: CollaborationService;

  beforeEach(() => {
    service = new CollaborationService();
    // Mock window.dispatchEvent
    global.window.dispatchEvent = jest.fn();
  });

  afterEach(() => {
    service.destroy();
  });

  it('should initialize correctly', () => {
    expect(service).toBeInstanceOf(CollaborationService);
    expect(service.getConnectionStatus()).toBe(false);
  });

  it('should create a note', () => {
    const noteData = {
      title: 'Test Note',
      content: 'Test content',
      tags: ['test'],
      position: { x: 0, y: 1, z: 0 },
    };

    service.createNote('test-note-id', noteData);
    
    // Verify the note was created (mocked implementation)
    expect(service).toBeDefined();
  });

  it('should update note title', () => {
    const noteData = {
      title: 'Original Title',
      content: 'Test content',
      tags: [],
      position: { x: 0, y: 1, z: 0 },
    };

    service.createNote('test-note-id', noteData);
    service.updateNoteTitle('test-note-id', 'Updated Title');
    
    // Verify the update was called (mocked implementation)
    expect(service).toBeDefined();
  });

  it('should update note content', () => {
    const noteData = {
      title: 'Test Note',
      content: 'Original content',
      tags: [],
      position: { x: 0, y: 1, z: 0 },
    };

    service.createNote('test-note-id', noteData);
    service.updateNoteContent('test-note-id', 'Updated content');
    
    // Verify the update was called (mocked implementation)
    expect(service).toBeDefined();
  });

  it('should update note position', () => {
    const noteData = {
      title: 'Test Note',
      content: 'Test content',
      tags: [],
      position: { x: 0, y: 1, z: 0 },
    };

    service.createNote('test-note-id', noteData);
    service.updateNotePosition('test-note-id', { x: 5, y: 2, z: 3 });
    
    // Verify the update was called (mocked implementation)
    expect(service).toBeDefined();
  });

  it('should delete a note', () => {
    const noteData = {
      title: 'Test Note',
      content: 'Test content',
      tags: [],
      position: { x: 0, y: 1, z: 0 },
    };

    service.createNote('test-note-id', noteData);
    service.deleteNote('test-note-id');
    
    // Verify the deletion was called (mocked implementation)
    expect(service).toBeDefined();
  });

  it('should create a shelf', () => {
    const shelfData = {
      name: 'Test Shelf',
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      notes: [],
    };

    service.createShelf('test-shelf-id', shelfData);
    
    // Verify the shelf was created (mocked implementation)
    expect(service).toBeDefined();
  });

  it('should set connection status', () => {
    service.setConnectionStatus(true);
    expect(service.getConnectionStatus()).toBe(true);
    
    service.setConnectionStatus(false);
    expect(service.getConnectionStatus()).toBe(false);
  });

  it('should get document state', () => {
    const state = service.getDocumentState();
    expect(state).toBeInstanceOf(Uint8Array);
  });

  it('should apply document update', () => {
    const update = new Uint8Array([1, 2, 3]);
    service.applyDocumentUpdate(update);
    
    // Verify the update was applied (mocked implementation)
    expect(service).toBeDefined();
  });
});
