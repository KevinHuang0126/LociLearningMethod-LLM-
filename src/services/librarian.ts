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


  async askLibrarian(
    userMessage: string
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
      // Build conversation context with history
      let fullQuery = userMessage;
      if (this.conversationHistory.length > 1) {
        const recentHistory = this.conversationHistory.slice(-6, -1); // Last 5 messages before current
        const historyContext = recentHistory.map(msg => 
          `${msg.role === 'user' ? 'User' : 'Librarian'}: ${msg.content}`
        ).join('\n\n');
        
        fullQuery = `Previous conversation:\n${historyContext}\n\nCurrent question: ${userMessage}`;
      }

      const data = await (window as any).electronAPI.claude.sendMessage(this.apiKey, fullQuery);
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
