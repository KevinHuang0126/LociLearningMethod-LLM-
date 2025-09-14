// Authentication debugging utilities
export const authDebug = {
  // Clear all authentication data
  clearAuthData: () => {
    localStorage.removeItem('loci-auth-storage');
    console.log('Cleared authentication storage');
  },

  // Check current auth state
  checkAuthState: () => {
    const storage = localStorage.getItem('loci-auth-storage');
    if (!storage) {
      console.log('No authentication data found');
      return null;
    }
    
    try {
      const parsed = JSON.parse(storage);
      console.log('Auth state:', {
        isAuthenticated: parsed.state?.isAuthenticated,
        userCount: parsed.state?.users?.length || 0,
        users: parsed.state?.users?.map((u: any) => ({ email: u.email, username: u.username })) || []
      });
      return parsed.state;
    } catch (e) {
      console.error('Error parsing auth storage:', e);
      return null;
    }
  },

  // Create a test user manually
  createTestUser: async () => {
    const simpleHash = async (password: string): Promise<string> => {
      const encoder = new TextEncoder();
      const data = encoder.encode(password + 'loci-salt-2025');
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const testUser = {
      id: crypto.randomUUID(),
      email: 'test@example.com',
      username: 'testuser',
      passwordHash: await simpleHash('password123'),
      createdAt: new Date(),
      lastLoginAt: new Date(),
    };

    const authState = {
      state: {
        isAuthenticated: false,
        user: null,
        token: null,
        users: [testUser]
      }
    };

    localStorage.setItem('loci-auth-storage', JSON.stringify(authState));
    console.log('Created test user:', { email: testUser.email, username: testUser.username });
    console.log('Test credentials: test@example.com / password123');
  }
};

// Make it available globally for debugging
(window as any).authDebug = authDebug;
