import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Types for our application state
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  position: { x: number; y: number; z: number };
  createdAt: Date;
  updatedAt: Date;
}

export interface Shelf {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  notes: string[]; // Note IDs
}

export interface AppState {
  // UI State
  isLoading: boolean;
  currentView: 'library' | 'editor' | 'settings';
  selectedNoteId: string | null;
  
  // 3D Library State
  shelves: Shelf[];
  notes: Note[];
  cameraPosition: { x: number; y: number; z: number };
  cameraRotation: { x: number; y: number; z: number };
  
  // Editor State
  editorContent: string;
  isEditorOpen: boolean;
  
  // Actions
  setLoading: (loading: boolean) => void;
  setCurrentView: (view: 'library' | 'editor' | 'settings') => void;
  selectNote: (noteId: string | null) => void;
  
  // Note Actions
  createNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  
  // Shelf Actions
  createShelf: (shelf: Omit<Shelf, 'id'>) => void;
  updateShelf: (id: string, updates: Partial<Shelf>) => void;
  deleteShelf: (id: string) => void;
  
  // Editor Actions
  openEditor: (noteId?: string) => void;
  closeEditor: () => void;
  updateEditorContent: (content: string) => void;
  
  // Camera Actions
  updateCameraPosition: (position: { x: number; y: number; z: number }) => void;
  updateCameraRotation: (rotation: { x: number; y: number; z: number }) => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial State
        isLoading: false,
        currentView: 'library',
        selectedNoteId: null,
        shelves: [
          {
            id: 'default-shelf',
            name: 'My First Shelf',
            position: { x: 0, y: 0, z: 0 },
            rotation: { x: 0, y: 0, z: 0 },
            notes: ['sample-note-1', 'sample-note-2', 'sample-note-3', 'sample-note-4'],
          },
        ],
        notes: [
          {
            id: 'sample-note-1',
            title: 'Important Research',
            content: '# Important Research Notes\n\nThis notebook contains critical research findings...',
            tags: ['important'],
            position: { x: 0, y: 0, z: 0 },
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: 'sample-note-2',
            title: 'Work Projects',
            content: '# Work Project Planning\n\nProject deadlines and task management...',
            tags: ['work'],
            position: { x: 0, y: 0, z: 0 },
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: 'sample-note-3',
            title: 'Personal Journal',
            content: '# Personal Thoughts\n\nDaily reflections and personal growth...',
            tags: ['personal'],
            position: { x: 0, y: 0, z: 0 },
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: 'sample-note-4',
            title: 'Learning Notes',
            content: '# Study Notes\n\nKey concepts and learning materials...',
            tags: [],
            position: { x: 0, y: 0, z: 0 },
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        cameraPosition: { x: 0, y: 5, z: 10 },
        cameraRotation: { x: 0, y: 0, z: 0 },
        editorContent: '',
        isEditorOpen: false,

        // UI Actions
        setLoading: (loading) => set({ isLoading: loading }),
        setCurrentView: (view) => set({ currentView: view }),
        selectNote: (noteId) => set({ selectedNoteId: noteId }),

        // Note Actions
        createNote: (noteData) => {
          const newNote: Note = {
            ...noteData,
            id: crypto.randomUUID(),
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          // Save to Electron database
          if ((window as any).electronAPI) {
            const dbNote = {
              id: newNote.id,
              title: newNote.title,
              content: newNote.content,
              tags: newNote.tags.join(','),
              position_x: newNote.position.x,
              position_y: newNote.position.y,
              position_z: newNote.position.z,
              created_at: newNote.createdAt.toISOString(),
              updated_at: newNote.updatedAt.toISOString(),
            };
            (window as any).electronAPI.db.createNote(dbNote);
          }
          
          set((state) => ({
            notes: [...state.notes, newNote],
          }));
        },

        updateNote: (id, updates) => {
          set((state) => ({
            notes: state.notes.map((note) => {
              if (note.id === id) {
                const updatedNote = { ...note, ...updates, updatedAt: new Date() };
                
                // Save to Electron database
                if ((window as any).electronAPI) {
                  const dbUpdates: any = {};
                  if (updates.title) dbUpdates.title = updates.title;
                  if (updates.content) dbUpdates.content = updates.content;
                  if (updates.tags) dbUpdates.tags = updates.tags.join(',');
                  if (updates.position) {
                    dbUpdates.position_x = updates.position.x;
                    dbUpdates.position_y = updates.position.y;
                    dbUpdates.position_z = updates.position.z;
                  }
                  dbUpdates.updated_at = updatedNote.updatedAt.toISOString();
                  (window as any).electronAPI.db.updateNote(id, dbUpdates);
                }
                
                return updatedNote;
              }
              return note;
            }),
          }));
        },

        deleteNote: (id) => {
          // Delete from Electron database
          if ((window as any).electronAPI) {
            (window as any).electronAPI.db.deleteNote(id);
          }
          
          set((state) => ({
            notes: state.notes.filter((note) => note.id !== id),
            shelves: state.shelves.map((shelf) => ({
              ...shelf,
              notes: shelf.notes.filter((noteId) => noteId !== id),
            })),
            selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
          }));
        },

        // Shelf Actions
        createShelf: (shelfData) => {
          const newShelf: Shelf = {
            ...shelfData,
            id: crypto.randomUUID(),
          };
          set((state) => ({
            shelves: [...state.shelves, newShelf],
          }));
        },

        updateShelf: (id, updates) => {
          set((state) => ({
            shelves: state.shelves.map((shelf) =>
              shelf.id === id ? { ...shelf, ...updates } : shelf
            ),
          }));
        },

        deleteShelf: (id) => {
          set((state) => ({
            shelves: state.shelves.filter((shelf) => shelf.id !== id),
          }));
        },

        // Editor Actions
        openEditor: (noteId) => {
          const state = get();
          let content = '';
          
          if (noteId) {
            const note = state.notes.find((n) => n.id === noteId);
            content = note?.content || '';
          }
          
          set({
            isEditorOpen: true,
            selectedNoteId: noteId || null,
            editorContent: content,
            currentView: 'editor',
          });
        },

        closeEditor: () => {
          set({
            isEditorOpen: false,
            editorContent: '',
            currentView: 'library',
          });
        },

        updateEditorContent: (content) => {
          set({ editorContent: content });
        },

        // Camera Actions
        updateCameraPosition: (position) => {
          set({ cameraPosition: position });
        },
        
        updateCameraRotation: (rotation) => {
          set({ cameraRotation: rotation });
        },
      }),
      {
        name: 'loci-app-storage',
        partialize: (state) => ({
          shelves: state.shelves,
          notes: state.notes,
          cameraPosition: state.cameraPosition,
          cameraRotation: state.cameraRotation,
        }),
      }
    ),
    {
      name: 'loci-app-store',
    }
  )
);

// Selector hooks for better performance
export const useNotes = () => useAppStore((state) => state.notes);
export const useShelves = () => useAppStore((state) => state.shelves);
export const useSelectedNote = () => {
  const selectedNoteId = useAppStore((state) => state.selectedNoteId);
  const notes = useAppStore((state) => state.notes);
  return notes.find((note) => note.id === selectedNoteId) || null;
};
export const useCurrentView = () => useAppStore((state) => state.currentView);
export const useIsLoading = () => useAppStore((state) => state.isLoading);
