// Authentication service for handling user data with Electron backend
export interface UserData {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
  lastLoginAt: Date;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: string;
    email: string;
    username: string;
    createdAt: Date;
    lastLoginAt: Date;
  };
  error?: string;
}

class AuthService {
  // Check if Electron API is available
  private get electronAPI() {
    return (window as any).electronAPI;
  }

  private get isElectron() {
    return typeof this.electronAPI !== 'undefined';
  }

  // Get all users (for local authentication)
  async getUsers(): Promise<UserData[]> {
    if (this.isElectron) {
      try {
        // In a real implementation, this would call a dedicated auth endpoint
        // For now, we'll use localStorage as fallback
        const users = localStorage.getItem('loci-users');
        return users ? JSON.parse(users) : [];
      } catch (error) {
        console.error('Failed to get users:', error);
        return [];
      }
    } else {
      // Fallback to localStorage for web version
      const users = localStorage.getItem('loci-users');
      return users ? JSON.parse(users) : [];
    }
  }

  // Save users (for local authentication)
  async saveUsers(users: UserData[]): Promise<boolean> {
    if (this.isElectron) {
      try {
        // In a real implementation, this would call a dedicated auth endpoint
        // For now, we'll use localStorage as fallback
        localStorage.setItem('loci-users', JSON.stringify(users));
        return true;
      } catch (error) {
        console.error('Failed to save users:', error);
        return false;
      }
    } else {
      // Fallback to localStorage for web version
      try {
        localStorage.setItem('loci-users', JSON.stringify(users));
        return true;
      } catch (error) {
        console.error('Failed to save users:', error);
        return false;
      }
    }
  }

  // Register a new user
  async registerUser(userData: Omit<UserData, 'id'>): Promise<AuthResponse> {
    try {
      const users = await this.getUsers();
      
      // Check if user already exists
      const existingUser = users.find(
        u => u.email.toLowerCase() === userData.email.toLowerCase() || 
             u.username.toLowerCase() === userData.username.toLowerCase()
      );
      
      if (existingUser) {
        return {
          success: false,
          error: 'User with this email or username already exists'
        };
      }
      
      // Create new user
      const newUser: UserData = {
        ...userData,
        id: crypto.randomUUID(),
      };
      
      // Save to storage
      const updatedUsers = [...users, newUser];
      const saved = await this.saveUsers(updatedUsers);
      
      if (!saved) {
        return {
          success: false,
          error: 'Failed to save user data'
        };
      }
      
      return {
        success: true,
        user: {
          id: newUser.id,
          email: newUser.email,
          username: newUser.username,
          createdAt: newUser.createdAt,
          lastLoginAt: newUser.lastLoginAt,
        }
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Registration failed. Please try again.'
      };
    }
  }

  // Authenticate user
  async authenticateUser(email: string, passwordHash: string): Promise<AuthResponse> {
    try {
      const users = await this.getUsers();
      
      // Find user
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        return {
          success: false,
          error: 'Invalid email or password'
        };
      }
      
      // Verify password hash
      if (user.passwordHash !== passwordHash) {
        return {
          success: false,
          error: 'Invalid email or password'
        };
      }
      
      // Update last login time
      const updatedUsers = users.map(u => 
        u.id === user.id 
          ? { ...u, lastLoginAt: new Date() }
          : u
      );
      
      await this.saveUsers(updatedUsers);
      
      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          createdAt: user.createdAt,
          lastLoginAt: new Date(),
        }
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return {
        success: false,
        error: 'Authentication failed. Please try again.'
      };
    }
  }

  // Get user by ID
  async getUserById(userId: string): Promise<UserData | null> {
    try {
      const users = await this.getUsers();
      return users.find(u => u.id === userId) || null;
    } catch (error) {
      console.error('Failed to get user by ID:', error);
      return null;
    }
  }

  // Update user data
  async updateUser(userId: string, updates: Partial<UserData>): Promise<boolean> {
    try {
      const users = await this.getUsers();
      const updatedUsers = users.map(u => 
        u.id === userId 
          ? { ...u, ...updates }
          : u
      );
      
      return await this.saveUsers(updatedUsers);
    } catch (error) {
      console.error('Failed to update user:', error);
      return false;
    }
  }

  // Delete user
  async deleteUser(userId: string): Promise<boolean> {
    try {
      const users = await this.getUsers();
      const filteredUsers = users.filter(u => u.id !== userId);
      
      return await this.saveUsers(filteredUsers);
    } catch (error) {
      console.error('Failed to delete user:', error);
      return false;
    }
  }

  // Clear all user data (for development/testing)
  async clearAllUsers(): Promise<boolean> {
    try {
      return await this.saveUsers([]);
    } catch (error) {
      console.error('Failed to clear users:', error);
      return false;
    }
  }

  // Session management
  saveSession(token: string, userId: string): void {
    localStorage.setItem('loci-auth-token', token);
    localStorage.setItem('loci-user-id', userId);
  }

  getSession(): { token: string | null; userId: string | null } {
    return {
      token: localStorage.getItem('loci-auth-token'),
      userId: localStorage.getItem('loci-user-id')
    };
  }

  clearSession(): void {
    localStorage.removeItem('loci-auth-token');
    localStorage.removeItem('loci-user-id');
  }
}

// Export singleton instance
export const authService = new AuthService();
