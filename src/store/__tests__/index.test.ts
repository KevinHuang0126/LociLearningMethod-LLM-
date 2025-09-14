import { useAppStore } from '../index';

// Mock zustand
jest.mock('zustand', () => ({
  create: (fn: any) => {
    const store = fn(() => ({}), () => ({}));
    return () => store;
  },
}));

describe('App Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAppStore.setState({
      isLoading: false,
      currentView: 'library',
      selectedNoteId: null,
      shelves: [],
      notes: [],
      cameraPosition: { x: 0, y: 5, z: 10 },
      editorContent: '',
      isEditorOpen: false,
    });
  });

  it('should initialize with default state', () => {
    const state = useAppStore.getState();
    
    expect(state.isLoading).toBe(false);
    expect(state.currentView).toBe('library');
    expect(state.selectedNoteId).toBe(null);
    expect(state.notes).toEqual([]);
    expect(state.shelves).toEqual([]);
    expect(state.isEditorOpen).toBe(false);
  });

  it('should create a new note', () => {
    const { createNote } = useAppStore.getState();
    
    createNote({
      title: 'Test Note',
      content: 'Test content',
      tags: ['test'],
      position: { x: 0, y: 1, z: 0 },
    });

    const state = useAppStore.getState();
    expect(state.notes).toHaveLength(1);
    expect(state.notes[0].title).toBe('Test Note');
    expect(state.notes[0].content).toBe('Test content');
    expect(state.notes[0].tags).toEqual(['test']);
  });

  it('should update a note', () => {
    const { createNote, updateNote } = useAppStore.getState();
    
    // Create a note first
    createNote({
      title: 'Original Title',
      content: 'Original content',
      tags: [],
      position: { x: 0, y: 1, z: 0 },
    });

    const noteId = useAppStore.getState().notes[0].id;
    
    // Update the note
    updateNote(noteId, {
      title: 'Updated Title',
      content: 'Updated content',
    });

    const state = useAppStore.getState();
    expect(state.notes[0].title).toBe('Updated Title');
    expect(state.notes[0].content).toBe('Updated content');
  });

  it('should delete a note', () => {
    const { createNote, deleteNote } = useAppStore.getState();
    
    // Create a note first
    createNote({
      title: 'Test Note',
      content: 'Test content',
      tags: [],
      position: { x: 0, y: 1, z: 0 },
    });

    const noteId = useAppStore.getState().notes[0].id;
    
    // Delete the note
    deleteNote(noteId);

    const state = useAppStore.getState();
    expect(state.notes).toHaveLength(0);
  });

  it('should create a new shelf', () => {
    const { createShelf } = useAppStore.getState();
    
    createShelf({
      name: 'Test Shelf',
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      notes: [],
    });

    const state = useAppStore.getState();
    expect(state.shelves).toHaveLength(2); // Including default shelf
    expect(state.shelves[1].name).toBe('Test Shelf');
  });

  it('should open and close editor', () => {
    const { openEditor, closeEditor } = useAppStore.getState();
    
    // Open editor
    openEditor();
    
    let state = useAppStore.getState();
    expect(state.isEditorOpen).toBe(true);
    expect(state.currentView).toBe('editor');
    
    // Close editor
    closeEditor();
    
    state = useAppStore.getState();
    expect(state.isEditorOpen).toBe(false);
    expect(state.currentView).toBe('library');
  });

  it('should set current view', () => {
    const { setCurrentView } = useAppStore.getState();
    
    setCurrentView('settings');
    
    const state = useAppStore.getState();
    expect(state.currentView).toBe('settings');
  });
});
