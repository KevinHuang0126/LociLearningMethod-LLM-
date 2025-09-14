import React, { useState, useEffect } from 'react';
import { useAuth, useAuthActions } from '../store/auth';

interface LoginProps {
  onSwitchToRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [rememberMe, setRememberMe] = useState(false);
  
  const { isLoading, error } = useAuth();
  const { login, clearError } = useAuthActions();

  // Clear errors when component mounts or form data changes
  useEffect(() => {
    clearError();
  }, [formData, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email.trim() || !formData.password) {
      return;
    }
    
    const success = await login(formData.email, formData.password);
    
    if (success) {
      // Login successful - the auth store will handle the state update
      // and the parent component will redirect to the main app
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="min-h-screen library-background flex items-center justify-center p-4">
      {/* Floating Books Animation */}
      <div className="floating-books">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="floating-book"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full leather-binding mb-4">
              <span className="text-3xl gold-accent">📚</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold library-text mb-2">
            Loci Learning Method
          </h1>
          <h2 className="text-2xl font-semibold gold-accent mb-2">
            Welcome Back, Scholar
          </h2>
          <p className="library-text opacity-90">
            Enter the halls of knowledge and access your 3D note library
          </p>
        </div>

        {/* Login Form */}
        <div className="wooden-card rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium library-text-dark mb-2">
                📧 Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 wooden-input rounded-md transition-all duration-200"
                placeholder="Enter your scholarly email"
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium library-text-dark mb-2">
                🔐 Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 wooden-input rounded-md transition-all duration-200"
                placeholder="Enter your secret passphrase"
                disabled={isLoading}
              />
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-amber-300 rounded"
                  disabled={isLoading}
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm library-text-dark">
                  📖 Remember this tome
                </label>
              </div>

              <div className="text-sm">
                <button
                  type="button"
                  className="font-medium gold-accent hover:text-yellow-400 transition-colors"
                  disabled={isLoading}
                  onClick={() => {
                    alert('Seek the librarian for assistance with forgotten passages!');
                  }}
                >
                  Forgotten passage?
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="leather-binding rounded-md p-4 border-l-4 border-red-600">
                <div className="flex items-center">
                  <span className="text-red-300 mr-2">⚠️</span>
                  <div className="text-sm text-red-200">
                    {error}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !formData.email.trim() || !formData.password}
              className="w-full wooden-button py-4 px-6 rounded-md text-lg font-semibold"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-3"></div>
                  Entering the Library...
                </div>
              ) : (
                <span className="flex items-center justify-center">
                  🚪 Enter the Library
                </span>
              )}
            </button>
          </form>

          {/* Switch to Register */}
          <div className="mt-6 text-center">
            <p className="text-sm library-text-dark">
              New to our halls of learning?{' '}
              <button
                onClick={onSwitchToRegister}
                className="font-medium gold-accent hover:text-yellow-400 transition-colors"
                disabled={isLoading}
              >
                📜 Begin your scholarly journey
              </button>
            </p>
          </div>
        </div>

        {/* Library Info */}
        <div className="parchment rounded-lg p-6 border-2 border-amber-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold library-text-dark mb-3 flex items-center justify-center">
              <span className="mr-2">🏛️</span>
              The Grand Library Awaits
            </h3>
            <p className="text-sm library-text-dark mb-4 leading-relaxed">
              Step into a revolutionary 3D note-taking experience where your thoughts take physical form in virtual space, 
              enhancing memory through the ancient method of loci.
            </p>
            <div className="grid grid-cols-3 gap-4 text-xs library-text-dark">
              <div className="text-center">
                <div className="text-lg mb-1">🗺️</div>
                <span>Spatial Navigation</span>
              </div>
              <div className="text-center">
                <div className="text-lg mb-1">📚</div>
                <span>Organized Knowledge</span>
              </div>
              <div className="text-center">
                <div className="text-lg mb-1">🧠</div>
                <span>Enhanced Memory</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm library-text opacity-75">
          <p>🔒 Secure • 🛡️ Private • ⚡ Innovative</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
