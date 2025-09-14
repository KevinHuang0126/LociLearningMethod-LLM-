import React, { useState, useEffect } from 'react';
import { useAuth, useAuthActions } from '../store/auth';

interface RegisterProps {
  onSwitchToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  const { isLoading, error } = useAuth();
  const { register, clearError } = useAuthActions();

  // Clear errors when component mounts or form data changes
  useEffect(() => {
    clearError();
    setValidationErrors([]);
  }, [formData, clearError]);

  const validateForm = (): boolean => {
    const errors: string[] = [];
    
    if (!formData.email.trim()) {
      errors.push('Email is required');
    } else if (!formData.email.includes('@') || !formData.email.includes('.')) {
      errors.push('Please enter a valid email address');
    }
    
    if (!formData.username.trim()) {
      errors.push('Username is required');
    } else if (formData.username.length < 3) {
      errors.push('Username must be at least 3 characters long');
    }
    
    if (!formData.password) {
      errors.push('Password is required');
    } else if (formData.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
    
    if (formData.password !== formData.confirmPassword) {
      errors.push('Passwords do not match');
    }
    
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const success = await register(formData.email, formData.username, formData.password);
    
    if (success) {
      // Registration successful - the auth store will handle the state update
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
        {[...Array(10)].map((_, i) => (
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
              <span className="text-3xl gold-accent">📜</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold library-text mb-2">
            Loci Learning Method
          </h1>
          <h2 className="text-2xl font-semibold gold-accent mb-2">
            Begin Your Scholarly Journey
          </h2>
          <p className="library-text opacity-90">
            Register to gain access to the halls of knowledge and join the 3D note-taking revolution
          </p>
        </div>

        {/* Registration Form */}
        <div className="wooden-card rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium library-text-dark mb-2">
                📧 Scholarly Email Address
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
                placeholder="Enter your academic email"
                disabled={isLoading}
              />
            </div>

            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium library-text-dark mb-2">
                👤 Scholar Name
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={formData.username}
                onChange={handleInputChange}
                className="w-full px-4 py-3 wooden-input rounded-md transition-all duration-200"
                placeholder="Choose your scholar identity"
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium library-text-dark mb-2">
                🔐 Secret Passphrase
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 wooden-input rounded-md transition-all duration-200"
                placeholder="Create a secure passphrase"
                disabled={isLoading}
              />
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium library-text-dark mb-2">
                🔒 Confirm Passphrase
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-4 py-3 wooden-input rounded-md transition-all duration-200"
                placeholder="Confirm your secret passphrase"
                disabled={isLoading}
              />
            </div>

            {/* Error Messages */}
            {(validationErrors.length > 0 || error) && (
              <div className="leather-binding rounded-md p-4 border-l-4 border-red-600">
                <div className="flex items-start">
                  <span className="text-red-300 mr-2 mt-0.5">⚠️</span>
                  <div className="text-sm text-red-200">
                    {validationErrors.length > 0 ? (
                      <ul className="space-y-1">
                        {validationErrors.map((err, index) => (
                          <li key={index} className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>{err}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>{error}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full wooden-button py-4 px-6 rounded-md text-lg font-semibold"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-3"></div>
                  Inscribing Your Name in the Registry...
                </div>
              ) : (
                <span className="flex items-center justify-center">
                  📜 Join the Academy
                </span>
              )}
            </button>
          </form>

          {/* Switch to Login */}
          <div className="mt-6 text-center">
            <p className="text-sm library-text-dark">
              Already a member of our academy?{' '}
              <button
                onClick={onSwitchToLogin}
                className="font-medium gold-accent hover:text-yellow-400 transition-colors"
                disabled={isLoading}
              >
                🚪 Return to the entrance
              </button>
            </p>
          </div>
        </div>

        {/* Academy Benefits */}
        <div className="parchment rounded-lg p-6 border-2 border-amber-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold library-text-dark mb-3 flex items-center justify-center">
              <span className="mr-2">🎓</span>
              Welcome to the Academy
            </h3>
            <p className="text-sm library-text-dark mb-4 leading-relaxed">
              Join our distinguished community of scholars and unlock the power of spatial memory. 
              Transform your note-taking with our revolutionary 3D library system.
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs library-text-dark">
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <div className="text-lg mb-2">🏛️</div>
                <div className="font-semibold mb-1">Immersive Environment</div>
                <div>Navigate your thoughts in 3D space</div>
              </div>
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <div className="text-lg mb-2">🧠</div>
                <div className="font-semibold mb-1">Memory Palace</div>
                <div>Ancient loci method enhanced</div>
              </div>
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <div className="text-lg mb-2">📚</div>
                <div className="font-semibold mb-1">Smart Organization</div>
                <div>Intelligent note categorization</div>
              </div>
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <div className="text-lg mb-2">🔒</div>
                <div className="font-semibold mb-1">Private & Secure</div>
                <div>Your knowledge stays protected</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm library-text opacity-75">
          <p>🔒 Secure • 🛡️ Private • ⚡ Revolutionary</p>
        </div>
      </div>
    </div>
  );
};

export default Register;
