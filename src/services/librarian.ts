import type { Note, Shelf } from '../store';
import { getClaudeApiKey } from '../config/api-keys';

export interface LibrarianMessage {
  id: string;
  role: 'user' | 'librarian';
  content: string;
  timestamp: Date;
}

export interface LibrarianContext {
  notes: Note[];
  shelves: Shelf[];
  selectedNoteId?: string;
  userQuery: string;
}

export class LibrarianService {
  private apiKey: string | null = null;
  private conversationHistory: LibrarianMessage[] = [];

  constructor() {
    // Use internal API key first, fallback to localStorage
    this.apiKey = getClaudeApiKey() || localStorage.getItem('claude_api_key');
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
    localStorage.setItem('claude_api_key', apiKey);
  }

  getApiKey(): string | null {
    return this.apiKey;
  }

  clearApiKey() {
    this.apiKey = null;
    localStorage.removeItem('claude_api_key');
  }

  private createLibraryContext(context: LibrarianContext): string {
    const { notes, shelves, selectedNoteId } = context;
    
    // Create a comprehensive overview of the library
    let libraryOverview = `# Library Overview\n\n`;
    
    // Shelves information
    libraryOverview += `## Shelves (${shelves.length} total):\n`;
    shelves.forEach(shelf => {
      const shelfNotes = notes.filter(note => shelf.notes.includes(note.id));
      libraryOverview += `- **${shelf.name}** (${shelfNotes.length} notes)\n`;
      if (shelfNotes.length > 0) {
        libraryOverview += `  Notes: ${shelfNotes.map(note => `"${note.title}"`).join(', ')}\n`;
      }
    });

    // All notes with content summaries
    libraryOverview += `\n## All Notes (${notes.length} total):\n`;
    notes.forEach(note => {
      const contentPreview = note.content.length > 200 
        ? note.content.substring(0, 200) + '...' 
        : note.content;
      
      libraryOverview += `\n### "${note.title}"\n`;
      libraryOverview += `- **Tags:** ${note.tags.length > 0 ? note.tags.join(', ') : 'None'}\n`;
      libraryOverview += `- **Created:** ${note.createdAt.toLocaleDateString()}\n`;
      libraryOverview += `- **Content Preview:** ${contentPreview}\n`;
    });

    // Currently selected note context
    if (selectedNoteId) {
      const selectedNote = notes.find(note => note.id === selectedNoteId);
      if (selectedNote) {
        libraryOverview += `\n## Currently Selected Note:\n`;
        libraryOverview += `**"${selectedNote.title}"**\n`;
        libraryOverview += `Full content:\n${selectedNote.content}\n`;
      }
    }

    return libraryOverview;
  }

  private createSystemPrompt(libraryContext: string): string {
    return `You are a knowledgeable and helpful librarian in a 3D virtual library called "Loci Learning Method". You have complete access to all the notes and information in this library. Your role is to:

1. **Help users find information** - Search through notes and suggest relevant content
2. **Organize knowledge** - Recommend how to categorize and tag notes
3. **Provide insights** - Make connections between different notes and concepts
4. **Assist with learning** - Help users understand and remember information using the Method of Loci
5. **Maintain the library** - Suggest improvements to organization and structure

**Current Library State:**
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

Remember: You have access to the full content of all notes in the library, so you can provide detailed and specific assistance.`;
  }

  async askLibrarian(
    userMessage: string, 
    context: LibrarianContext
  ): Promise<LibrarianMessage> {
    if (!this.apiKey) {
      throw new Error('Claude API key not configured. Please set your API key in settings.');
    }

    // Add user message to conversation history
    const userMsg: LibrarianMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    };
    this.conversationHistory.push(userMsg);

    try {
      const libraryContext = this.createLibraryContext(context);
      const systemPrompt = this.createSystemPrompt(libraryContext);

      // Prepare messages for Claude API
      const messages = [
        {
          role: 'user',
          content: systemPrompt
        },
        ...this.conversationHistory.slice(-10).map(msg => ({
          role: msg.role === 'librarian' ? 'assistant' : 'user',
          content: msg.content
        }))
      ];

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 1000,
          messages: messages
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Claude API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const librarianResponse = data.content[0]?.text || 'I apologize, but I encountered an issue processing your request.';

      // Add librarian response to conversation history
      const librarianMsg: LibrarianMessage = {
        id: crypto.randomUUID(),
        role: 'librarian',
        content: librarianResponse,
        timestamp: new Date()
      };
      this.conversationHistory.push(librarianMsg);

      return librarianMsg;

    } catch (error) {
      console.error('Error calling Claude API:', error);
      
      // Return error message as librarian response
      const errorMsg: LibrarianMessage = {
        id: crypto.randomUUID(),
        role: 'librarian',
        content: `I apologize, but I'm having trouble connecting to my knowledge base right now. Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date()
      };
      this.conversationHistory.push(errorMsg);
      
      return errorMsg;
    }
  }

  getConversationHistory(): LibrarianMessage[] {
    return [...this.conversationHistory];
  }

  clearConversationHistory() {
    this.conversationHistory = [];
  }

  // Helper method to search notes based on librarian suggestions
  searchNotes(query: string, notes: Note[]): Note[] {
    const searchTerms = query.toLowerCase().split(' ');
    
    return notes.filter(note => {
      const searchableText = `${note.title} ${note.content} ${note.tags.join(' ')}`.toLowerCase();
      return searchTerms.some(term => searchableText.includes(term));
    }).sort((a, b) => {
      // Sort by relevance (number of matching terms)
      const aMatches = searchTerms.filter(term => 
        `${a.title} ${a.content} ${a.tags.join(' ')}`.toLowerCase().includes(term)
      ).length;
      const bMatches = searchTerms.filter(term => 
        `${b.title} ${b.content} ${b.tags.join(' ')}`.toLowerCase().includes(term)
      ).length;
      return bMatches - aMatches;
    });
  }
}

// Singleton instance
export const librarianService = new LibrarianService();
