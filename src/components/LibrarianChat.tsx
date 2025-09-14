import React, { useState, useRef, useEffect } from 'react';
import { librarianService, type LibrarianMessage } from '../services/librarian';
import { useAppStore, useNotes, useShelves } from '../store';

interface LibrarianChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LibrarianChat({ isOpen, onClose }: LibrarianChatProps) {
  const [messages, setMessages] = useState<LibrarianMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState(librarianService.getApiKey() || '');
  const [showApiKeyInput, setShowApiKeyInput] = useState(!librarianService.getApiKey());
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const notes = useNotes();
  const shelves = useShelves();
  const { selectedNoteId } = useAppStore();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !showApiKeyInput) {
      inputRef.current?.focus();
    }
  }, [isOpen, showApiKeyInput]);

  // Load conversation history when component mounts
  useEffect(() => {
    if (isOpen) {
      const existingMessages = librarianService.getConversationHistory();
      setMessages(existingMessages);
      
      // If no existing messages and API key is available, add welcome message
      if (existingMessages.length === 0 && librarianService.getApiKey()) {
        const welcomeMessage: LibrarianMessage = {
          id: crypto.randomUUID(),
          role: 'librarian',
          content: `Hello! I'm your librarian assistant. I have access to all ${notes.length} notes across ${shelves.length} shelves in your library. I can help you find information, organize your notes, make connections between ideas, and assist with your learning journey using the Method of Loci. What would you like to know?`,
          timestamp: new Date()
        };
        setMessages([welcomeMessage]);
      }
    }
  }, [isOpen, notes.length, shelves.length]);

  const handleApiKeySubmit = () => {
    if (apiKey.trim()) {
      librarianService.setApiKey(apiKey.trim());
      setShowApiKeyInput(false);
      
      // Add welcome message
      const welcomeMessage: LibrarianMessage = {
        id: crypto.randomUUID(),
        role: 'librarian',
        content: `Hello! I'm your librarian assistant. I have access to all ${notes.length} notes across ${shelves.length} shelves in your library. I can help you find information, organize your notes, make connections between ideas, and assist with your learning journey using the Method of Loci. What would you like to know?`,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    try {
      await librarianService.askLibrarian(userMessage, {
        notes,
        shelves,
        selectedNoteId: selectedNoteId || undefined,
        userQuery: userMessage
      });

      // Update messages with the full conversation history
      setMessages(librarianService.getConversationHistory());
    } catch (error) {
      console.error('Error sending message to librarian:', error);
      
      // Add error message
      const errorMessage: LibrarianMessage = {
        id: crypto.randomUUID(),
        role: 'librarian',
        content: `I apologize, but I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please check your API key and try again.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (showApiKeyInput) {
        handleApiKeySubmit();
      } else {
        handleSendMessage();
      }
    }
  };

  const clearConversation = () => {
    librarianService.clearConversationHistory();
    setMessages([]);
  };

  const removeApiKey = () => {
    librarianService.clearApiKey();
    setApiKey('');
    setShowApiKeyInput(true);
    setMessages([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <span className="text-amber-600 text-xl">📚</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Librarian Assistant</h2>
              <p className="text-sm text-gray-500">
                {notes.length} notes • {shelves.length} shelves
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!showApiKeyInput && (
              <>
                <button
                  onClick={clearConversation}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded"
                  title="Clear conversation"
                >
                  Clear
                </button>
                <button
                  onClick={removeApiKey}
                  className="px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                  title="Remove API key"
                >
                  Reset API
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* API Key Setup */}
        {showApiKeyInput && (
          <div className="p-6 flex-1 flex flex-col justify-center">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-amber-600 text-2xl">🔑</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Connect to Claude API
              </h3>
              <p className="text-gray-600 mb-4">
                To enable the librarian assistant, please enter your Claude API key from Anthropic.
              </p>
              <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg mb-4">
                <p className="mb-2">
                  <strong>How to get your API key:</strong>
                </p>
                <ol className="text-left list-decimal list-inside space-y-1">
                  <li>Visit <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">console.anthropic.com</a></li>
                  <li>Sign up or log in to your account</li>
                  <li>Navigate to API Keys section</li>
                  <li>Create a new API key</li>
                  <li>Copy and paste it below</li>
                </ol>
              </div>
            </div>
            
            <div className="space-y-4">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter your Claude API key..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
              <button
                onClick={handleApiKeySubmit}
                disabled={!apiKey.trim()}
                className="w-full bg-amber-600 text-white py-3 px-4 rounded-lg hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
              >
                Connect Librarian
              </button>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        {!showApiKeyInput && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-gray-400 text-xl">💬</span>
                  </div>
                  <p>Ask me anything about your notes and library!</p>
                </div>
              )}
              
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    <div
                      className={`text-xs mt-1 ${
                        message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full"></div>
                      <span>Librarian is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex space-x-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask the librarian about your notes..."
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent disabled:bg-gray-100"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
                >
                  Send
                </button>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Press Enter to send • Shift+Enter for new line
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
