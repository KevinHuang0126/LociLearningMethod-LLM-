import { useEffect, useState } from 'react';
import { useAppStore, useCurrentView, useNotes, useShelves } from './store';
import { useAuth, useAuthActions } from './store/auth';
import Library3D from './components/Library3D';
import NoteEditor from './components/NoteEditor';
import Login from './components/Login';
import Register from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';

// Extend the Window interface to include electronAPI
declare global {
  interface Window {
    electronAPI: {
      ping: () => Promise<string>;
      db: {
        getNotes: () => Promise<any[]>;
        getNote: (id: string) => Promise<any>;
        createNote: (note: any) => Promise<boolean>;
        updateNote: (id: string, updates: any) => Promise<boolean>;
        deleteNote: (id: string) => Promise<boolean>;
        getShelves: () => Promise<any[]>;
        getShelf: (id: string) => Promise<any>;
        createShelf: (shelf: any) => Promise<boolean>;
        updateShelf: (id: string, updates: any) => Promise<boolean>;
        deleteShelf: (id: string) => Promise<boolean>;
        addNoteToShelf: (shelfId: string, noteId: string) => Promise<boolean>;
        removeNoteFromShelf: (shelfId: string, noteId: string) => Promise<boolean>;
        getNotesForShelf: (shelfId: string) => Promise<any[]>;
        getShelvesForNote: (noteId: string) => Promise<any[]>;
      };
      updater: {
        checkForUpdates: () => Promise<boolean>;
        downloadUpdate: () => Promise<boolean>;
        installUpdate: () => Promise<boolean>;
        onCheckingForUpdate: (callback: () => void) => void;
        onUpdateAvailable: (callback: (info: any) => void) => void;
        onUpdateNotAvailable: (callback: (info: any) => void) => void;
        onError: (callback: (error: string) => void) => void;
        onDownloadProgress: (callback: (progress: any) => void) => void;
        onUpdateDownloaded: (callback: (info: any) => void) => void;
        removeAllListeners: () => void;
      };
    };
  }
}

function App() {
  const [pingResponse, setPingResponse] = useState<string>('');
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const currentView = useCurrentView();
  const notes = useNotes();
  const shelves = useShelves();
  const { setCurrentView, createNote, openEditor } = useAppStore();
  const { isAuthenticated, user } = useAuth();
  const { checkAuthStatus, logout } = useAuthActions();

  useEffect(() => {
    // Check authentication status on app load
    checkAuthStatus();
    
    // Test the IPC communication
    const testPing = async () => {
      try {
        const response = await window.electronAPI.ping();
        setPingResponse(response);
      } catch (error) {
        console.error('Failed to ping Electron:', error);
        setPingResponse('Error: Could not connect to Electron');
      }
    };

    testPing();
  }, [checkAuthStatus]);

  const handleCreateNote = () => {
    createNote({
      title: 'New Note',
      content: '# New Note\n\nStart writing your thoughts here...',
      tags: [],
      position: { x: Math.random() * 10 - 5, y: 1, z: Math.random() * 10 - 5 },
    });
  };

  // If not authenticated, show authentication screens
  if (!isAuthenticated) {
    if (authView === 'register') {
      return <Register onSwitchToLogin={() => setAuthView('login')} />;
    }
    return <Login onSwitchToRegister={() => setAuthView('register')} />;
  }

  // Use ProtectedRoute to wrap the main application content
  return (
    <ProtectedRoute>
      {/* Render different views based on current view */}
      {currentView === 'library' && <Library3D />}
      {currentView === 'editor' && <NoteEditor />}
      
      {currentView === 'settings' && (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
              <p className="text-gray-600 dark:text-gray-300">Configure your 3D Note-Taking Application</p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Application Settings</h2>
              <p className="text-gray-600 dark:text-gray-300">Settings panel coming soon...</p>
              
              <div className="mt-6 space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                  <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Account Information</h3>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    Logged in as: <strong>{user?.username}</strong> ({user?.email})
                  </p>
                  <p className="text-blue-600 dark:text-blue-400 text-xs mt-1">
                    Member since: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                  </p>
                </div>
                
                <div className="flex space-x-4">
                  <button
                    onClick={() => setCurrentView('library')}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Back to Library
                  </button>
                  
                  <button
                    onClick={logout}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Default dashboard view */}
      {currentView !== 'library' && currentView !== 'editor' && currentView !== 'settings' && (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Loci Learning Method</h1>
              <p className="text-gray-600 dark:text-gray-300">Welcome back, {user?.username}!</p>
            </div>
        
        {/* Navigation */}
        <div className="flex justify-center mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 flex space-x-2">
            <button
              onClick={() => setCurrentView('library')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'library'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              3D Library
            </button>
            <button
              onClick={() => openEditor()}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'editor'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Note Editor
            </button>
            <button
              onClick={() => setCurrentView('settings')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'settings'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Settings
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* System Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">System Status</h2>
            
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-100 dark:border-blue-800">
                <h3 className="font-medium text-blue-800 dark:text-blue-200 text-sm">Electron</h3>
                <p className="text-blue-700 dark:text-blue-300 text-xs mt-1">
                  {pingResponse || 'Testing...'}
                </p>
              </div>
              
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-100 dark:border-green-800">
                <h3 className="font-medium text-green-800 dark:text-green-200 text-sm">Mode</h3>
                <p className="text-green-700 dark:text-green-300 text-xs mt-1">
                  {import.meta.env.MODE}
                </p>
              </div>

              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-md border border-purple-100 dark:border-purple-800">
                <h3 className="font-medium text-purple-800 dark:text-purple-200 text-sm">State</h3>
                <p className="text-purple-700 dark:text-purple-300 text-xs mt-1">
                  {notes.length} notes, {shelves.length} shelves
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h2>
            
            <div className="space-y-3">
              <button
                onClick={handleCreateNote}
                className="w-full p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors"
              >
                Create New Note
              </button>
              
              <button
                onClick={() => openEditor()}
                className="w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-md text-sm font-medium transition-colors"
              >
                Open Editor
              </button>
              
              <button
                onClick={() => setCurrentView('library')}
                className="w-full p-3 bg-purple-500 hover:bg-purple-600 text-white rounded-md text-sm font-medium transition-colors"
              >
                View 3D Library
              </button>
            </div>
          </div>

          {/* Recent Notes */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Recent Notes</h2>
            
            {notes.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No notes yet. Create your first note!</p>
            ) : (
              <div className="space-y-2">
                {notes.slice(-5).reverse().map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => openEditor(note.id)}
                  >
                    <h3 className="font-medium text-gray-800 dark:text-white text-sm">{note.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
            <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
              <p>Loci Learning Method v0.1.0</p>
              <p className="mt-1">Built with Electron, React, TypeScript, Vite, and Zustand</p>
            </div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}

export default App;
