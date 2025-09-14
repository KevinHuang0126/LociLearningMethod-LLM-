import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Types for authentication
export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
  lastLoginAt: Date;
}

export interface AuthState {
  // Authentication State
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  
  // User Database (in production, this would be in a real database)
  users: Array<{
    id: string;
    email: string;
    username: string;
    passwordHash: string;
    createdAt: Date;
    lastLoginAt: Date;
  }>;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, username: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
  checkAuthStatus: () => boolean;
}

// Simple hash function for browser compatibility
const simpleHash = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'loci-salt-2025');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Simple token generation
const generateToken = (userId: string, email: string, username: string): string => {
  const payload = {
    userId,
    email,
    username,
    exp: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
  };
  return btoa(JSON.stringify(payload));
};

// Token validation
const validateToken = (token: string): { valid: boolean; payload?: any } => {
  try {
    const payload = JSON.parse(atob(token));
    if (payload.exp < Date.now()) {
      return { valid: false };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false };
  }
};

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial State
        isAuthenticated: false,
        user: null,
        token: null,
        isLoading: false,
        error: null,
        users: [], // This simulates a user database
        
        // Register new user
        register: async (email: string, username: string, password: string) => {
          set({ isLoading: true, error: null });
          
          try {
            const state = get();
            
            // Check if user already exists
            const existingUser = state.users.find(
              u => u.email.toLowerCase() === email.toLowerCase() || 
                   u.username.toLowerCase() === username.toLowerCase()
            );
            
            if (existingUser) {
              set({ 
                error: 'User with this email or username already exists', 
                isLoading: false 
              });
              return false;
            }
            
            // Validate inputs
            if (!email || !username || !password) {
              set({ error: 'All fields are required', isLoading: false });
              return false;
            }
            
            if (password.length < 6) {
              set({ error: 'Password must be at least 6 characters long', isLoading: false });
              return false;
            }
            
            if (!email.includes('@')) {
              set({ error: 'Please enter a valid email address', isLoading: false });
              return false;
            }
            
            // Hash password
            const passwordHash = await simpleHash(password);
            
            // Create new user
            const newUser = {
              id: crypto.randomUUID(),
              email: email.toLowerCase(),
              username,
              passwordHash,
              createdAt: new Date(),
              lastLoginAt: new Date(),
            };
            
            // Generate token
            const token = generateToken(newUser.id, newUser.email, newUser.username);
            
            // Update state
            set({
              users: [...state.users, newUser],
              isAuthenticated: true,
              user: {
                id: newUser.id,
                email: newUser.email,
                username: newUser.username,
                createdAt: newUser.createdAt,
                lastLoginAt: newUser.lastLoginAt,
              },
              token,
              isLoading: false,
              error: null,
            });
            
            return true;
          } catch (error) {
            set({ 
              error: 'Registration failed. Please try again.', 
              isLoading: false 
            });
            return false;
          }
        },
        
        // Login user
        login: async (email: string, password: string) => {
          set({ isLoading: true, error: null });
          
          try {
            const state = get();
            
            // Find user
            const user = state.users.find(
              u => u.email.toLowerCase() === email.toLowerCase()
            );
            
            if (!user) {
              set({ 
                error: 'Invalid email or password', 
                isLoading: false 
              });
              return false;
            }
            
            // Verify password
            const hashedPassword = await simpleHash(password);
            const isValidPassword = hashedPassword === user.passwordHash;
            
            if (!isValidPassword) {
              set({ 
                error: 'Invalid email or password', 
                isLoading: false 
              });
              return false;
            }
            
            // Update last login time
            const updatedUsers = state.users.map(u => 
              u.id === user.id 
                ? { ...u, lastLoginAt: new Date() }
                : u
            );
            
            // Generate token
            const token = generateToken(user.id, user.email, user.username);
            
            // Update state
            set({
              users: updatedUsers,
              isAuthenticated: true,
              user: {
                id: user.id,
                email: user.email,
                username: user.username,
                createdAt: user.createdAt,
                lastLoginAt: new Date(),
              },
              token,
              isLoading: false,
              error: null,
            });
            
            return true;
          } catch (error) {
            set({ 
              error: 'Login failed. Please try again.', 
              isLoading: false 
            });
            return false;
          }
        },
        
        // Logout user
        logout: () => {
          set({
            isAuthenticated: false,
            user: null,
            token: null,
            error: null,
          });
        },
        
        // Clear error
        clearError: () => {
          set({ error: null });
        },
        
        // Set loading state
        setLoading: (loading: boolean) => {
          set({ isLoading: loading });
        },
        
        // Check if user is authenticated (validate token)
        checkAuthStatus: () => {
          const state = get();
          
          if (!state.token) {
            return false;
          }
          
          const { valid } = validateToken(state.token);
          
          if (!valid) {
            // Invalid or expired token, logout user
            get().logout();
            return false;
          }
          
          return true;
        },
      }),
      {
        name: 'loci-auth-storage',
        partialize: (state) => ({
          isAuthenticated: state.isAuthenticated,
          user: state.user,
          token: state.token,
          users: state.users, // In production, this wouldn't be stored client-side
        }),
      }
    ),
    {
      name: 'loci-auth-store',
    }
  )
);

// Selector hooks for better performance
export const useAuth = () => useAuthStore((state) => ({
  isAuthenticated: state.isAuthenticated,
  user: state.user,
  isLoading: state.isLoading,
  error: state.error,
}));

export const useAuthActions = () => useAuthStore((state) => ({
  login: state.login,
  register: state.register,
  logout: state.logout,
  clearError: state.clearError,
  checkAuthStatus: state.checkAuthStatus,
}));
