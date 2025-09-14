import { app, BrowserWindow, ipcMain } from 'electron';
import DatabaseService from './database.js';
import { autoUpdater } from 'electron-updater';
import CrashHandler from './crashHandler.js';
import * as path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;
let dbService: DatabaseService;
let crashHandler: CrashHandler;

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
  });

  if (isDev) {
    // In development, load from Vite dev server
    await mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the built files
    await mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
};

const setupDatabaseIPC = () => {
  // Database IPC handlers
  ipcMain.handle('db:getNotes', () => {
    return dbService.getNotes();
  });

  ipcMain.handle('db:getNote', (_, id: string) => {
    return dbService.getNote(id);
  });

  ipcMain.handle('db:createNote', (_, note) => {
    dbService.createNote(note);
    return true;
  });

  ipcMain.handle('db:updateNote', (_, id: string, updates) => {
    dbService.updateNote(id, updates);
    return true;
  });

  ipcMain.handle('db:deleteNote', (_, id: string) => {
    dbService.deleteNote(id);
    return true;
  });

  ipcMain.handle('db:getShelves', () => {
    return dbService.getShelves();
  });

  ipcMain.handle('db:getShelf', (_, id: string) => {
    return dbService.getShelf(id);
  });

  ipcMain.handle('db:createShelf', (_, shelf) => {
    dbService.createShelf(shelf);
    return true;
  });

  ipcMain.handle('db:updateShelf', (_, id: string, updates) => {
    dbService.updateShelf(id, updates);
    return true;
  });

  ipcMain.handle('db:deleteShelf', (_, id: string) => {
    dbService.deleteShelf(id);
    return true;
  });

  ipcMain.handle('db:addNoteToShelf', (_, shelfId: string, noteId: string) => {
    dbService.addNoteToShelf(shelfId, noteId);
    return true;
  });

  ipcMain.handle('db:removeNoteFromShelf', (_, shelfId: string, noteId: string) => {
    dbService.removeNoteFromShelf(shelfId, noteId);
    return true;
  });

  ipcMain.handle('db:getNotesForShelf', (_, shelfId: string) => {
    return dbService.getNotesForShelf(shelfId);
  });

  ipcMain.handle('db:getShelvesForNote', (_, noteId: string) => {
    return dbService.getShelvesForNote(noteId);
  });
};

const setupAutoUpdater = () => {
  // Auto-updater IPC handlers
  ipcMain.handle('updater:checkForUpdates', () => {
    if (!isDev) {
      autoUpdater.checkForUpdates();
    }
    return true;
  });

  ipcMain.handle('updater:downloadUpdate', () => {
    if (!isDev) {
      autoUpdater.downloadUpdate();
    }
    return true;
  });

  ipcMain.handle('updater:installUpdate', () => {
    if (!isDev) {
      autoUpdater.quitAndInstall();
    }
    return true;
  });

  // Auto-updater events
  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for update...');
    if (mainWindow) {
      mainWindow.webContents.send('updater:checking-for-update');
    }
  });

  autoUpdater.on('update-available', (info) => {
    console.log('Update available.');
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-available', info);
    }
  });

  autoUpdater.on('update-not-available', (info) => {
    console.log('Update not available.');
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-not-available', info);
    }
  });

  autoUpdater.on('error', (err) => {
    console.log('Error in auto-updater. ' + err);
    if (mainWindow) {
      mainWindow.webContents.send('updater:error', err.message);
    }
  });

  autoUpdater.on('download-progress', (progressObj) => {
    let log_message = "Download speed: " + progressObj.bytesPerSecond;
    log_message = log_message + ' - Downloaded ' + progressObj.percent + '%';
    log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')';
    console.log(log_message);
    if (mainWindow) {
      mainWindow.webContents.send('updater:download-progress', progressObj);
    }
  });

  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded');
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-downloaded', info);
    }
  });
};

const setupClaudeAPI = () => {
  // Claude API IPC handler with full database access
  ipcMain.handle('claude:sendMessage', async (_, { apiKey, userQuery }) => {
    const modelOptions = [
      'claude-3-5-sonnet-20241022',
      'claude-3-5-sonnet-20240620', 
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
      'claude-3-opus-20240229'
    ];

    // Get all notes and shelves from database
    const allNotes = dbService.getNotes();
    const allShelves = dbService.getShelves();

    // Debug logging
    console.log('Database query results:');
    console.log(`Found ${allNotes.length} notes:`, allNotes.map(n => n.title));
    console.log(`Found ${allShelves.length} shelves:`, allShelves.map(s => s.name));

    // Create comprehensive library context
    let libraryContext = `# Complete Library Overview\n\n`;
    
    // Shelves information
    libraryContext += `## Shelves (${allShelves.length} total):\n`;
    for (const shelf of allShelves) {
      const shelfNotes = dbService.getNotesForShelf(shelf.id);
      libraryContext += `- **${shelf.name}** (${shelfNotes.length} notes)\n`;
      if (shelfNotes.length > 0) {
        libraryContext += `  Notes: ${shelfNotes.map(note => `"${note.title}"`).join(', ')}\n`;
      }
    }

    // All notes with full content
    libraryContext += `\n## All Notes (${allNotes.length} total):\n`;
    allNotes.forEach(note => {
      const createdDate = note.created_at ? new Date(note.created_at) : new Date();
      const tags = note.tags ? note.tags.split(',').filter(tag => tag.trim()) : [];
      libraryContext += `\n### "${note.title}"\n`;
      libraryContext += `- **Tags:** ${tags.length > 0 ? tags.join(', ') : 'None'}\n`;
      libraryContext += `- **Created:** ${createdDate.toLocaleDateString()}\n`;
      libraryContext += `- **Full Content:**\n${note.content}\n`;
    });

    console.log('Library context being sent to Claude:', libraryContext.substring(0, 500) + '...');

    const systemPrompt = `You are a knowledgeable and helpful librarian in a 3D virtual library called "Loci Learning Method". You have complete access to all the notes and information in this library. Your role is to:

1. **Help users find information** - Search through notes and suggest relevant content
2. **Organize knowledge** - Recommend how to categorize and tag notes
3. **Provide insights** - Make connections between different notes and concepts
4. **Assist with learning** - Help users understand and remember information using the Method of Loci
5. **Maintain the library** - Suggest improvements to organization and structure

**Current Complete Library State:**
${libraryContext}

**Your personality:**
- Friendly, knowledgeable, and patient
- Enthusiastic about learning and knowledge organization
- Helpful in making connections between ideas
- Supportive of the user's learning journey

**Guidelines:**
- Always reference specific notes when relevant
- Suggest connections between different notes
- Recommend tagging strategies for better organization
- Help with the spatial memory aspects of the Method of Loci
- Be concise but thorough in your responses
- If you don't have enough information, ask clarifying questions
- **IMPORTANT: Keep responses to 2 paragraphs maximum. Be concise and focused.**

Remember: You have access to the full content of all notes in the library, so you can provide detailed and specific assistance. Always limit your response to 2 paragraphs or less.`;

    const messages = [
      {
        role: 'user',
        content: systemPrompt
      },
      {
        role: 'user', 
        content: userQuery
      }
    ];

    for (const model of modelOptions) {
      try {
        console.log(`Trying model: ${model}`);
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: model,
            max_tokens: 1000,
            messages: messages
          })
        });

        if (response.ok) {
          console.log(`Successfully using model: ${model}`);
          const data = await response.json();
          return data;
        } else if (response.status === 404) {
          console.log(`Model ${model} not available, trying next...`);
          continue;
        } else {
          const errorData = await response.json().catch(() => ({})) as any;
          throw new Error(`Claude API error: ${response.status} - ${JSON.stringify(errorData)}`);
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes('404')) {
          continue; // Try next model
        }
        console.error('Error calling Claude API:', error);
        throw error;
      }
    }

    throw new Error('No available Claude models found for your API key. Please check your API key permissions.');
  });
};

app.whenReady().then(async () => {
  // Initialize crash handler
  crashHandler = new CrashHandler();

  // Initialize database service
  dbService = new DatabaseService();

  // Set up IPC handlers for database operations
  setupDatabaseIPC();

  // Set up auto-updater
  setupAutoUpdater();

  // Set up Claude API
  setupClaudeAPI();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (dbService) {
      dbService.close();
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  if (dbService) {
    dbService.close();
  }
});

// Example IPC handler
ipcMain.handle('ping', () => 'pong');
