import { useEffect, useState } from 'react';
import { useAppStore, useSelectedNote } from '../store';

export default function NoteEditor() {
  const selectedNote = useSelectedNote();
  const { 
    editorContent, 
    updateEditorContent, 
    updateNote, 
    closeEditor, 
    isEditorOpen 
  } = useAppStore();
  
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setTags(selectedNote.tags.join(', '));
      updateEditorContent(selectedNote.content);
    } else {
      setTitle('New Note');
      setTags('');
      updateEditorContent('# New Note\n\nStart writing your thoughts here...');
    }
  }, [selectedNote, updateEditorContent]);

  const handleSave = () => {
    if (selectedNote) {
      updateNote(selectedNote.id, {
        title,
        content: editorContent,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
      });
    }
  };

  const handleClose = () => {
    handleSave();
    closeEditor();
  };

  if (!isEditorOpen) {
    return null;
  }

  return (
    <div className="h-screen w-full bg-white dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Note Editor</h1>
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Save
            </button>
            <button
              onClick={handleClose}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="Enter note title..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="work, personal, important..."
            />
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 p-4">
        <textarea
          value={editorContent}
          onChange={(e) => updateEditorContent(e.target.value)}
          className="w-full h-full resize-none border border-gray-300 dark:border-gray-600 rounded-md p-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
          placeholder="Start writing your note here..."
        />
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
          <span>
            {selectedNote ? `Editing: ${selectedNote.title}` : 'New Note'}
          </span>
          <span>
            {editorContent.length} characters
          </span>
        </div>
      </div>
    </div>
  );
}
