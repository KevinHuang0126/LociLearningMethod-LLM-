import React from 'react';
import { useAuthStore } from '../store/auth';

interface GameOverlayProps {
  isVisible: boolean;
  onClose: () => void;
}

const GameOverlay: React.FC<GameOverlayProps> = ({ isVisible, onClose }) => {
  const { logout, user } = useAuthStore();

  const handleLogout = () => {
    logout();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Dark backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-75 backdrop-blur-sm" />
      
      {/* Overlay content */}
      <div className="relative z-10 wooden-card rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full leather-binding mb-4">
            <span className="text-2xl gold-accent">⏸️</span>
          </div>
          <h2 className="text-2xl font-bold library-text mb-2">Library Menu</h2>
          <p className="library-text-dark opacity-75">
            Welcome back, {user?.username}
          </p>
        </div>

        {/* Menu Options */}
        <div className="space-y-3">
          {/* Resume */}
          <button
            onClick={onClose}
            className="w-full wooden-button py-3 px-4 rounded-md text-left flex items-center"
          >
            <span className="mr-3 text-lg">▶️</span>
            <span className="font-medium">Resume Exploration</span>
          </button>

          {/* Controls Guide */}
          <button className="w-full wooden-button py-3 px-4 rounded-md text-left flex items-center">
            <span className="mr-3 text-lg">🎮</span>
            <span className="font-medium">Controls & Help</span>
          </button>

          {/* Settings */}
          <button className="w-full wooden-button py-3 px-4 rounded-md text-left flex items-center">
            <span className="mr-3 text-lg">⚙️</span>
            <span className="font-medium">Settings</span>
          </button>

          {/* Library Stats */}
          <button className="w-full wooden-button py-3 px-4 rounded-md text-left flex items-center">
            <span className="mr-3 text-lg">📊</span>
            <span className="font-medium">Library Statistics</span>
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full wooden-button py-3 px-4 rounded-md text-left flex items-center border-2 border-red-400 hover:border-red-300"
          >
            <span className="mr-3 text-lg">🚪</span>
            <span className="font-medium">Exit Library</span>
          </button>
        </div>

        {/* Controls Info */}
        <div className="parchment rounded-lg p-4 mt-6 border-2 border-amber-200">
          <h3 className="text-sm font-semibold library-text-dark mb-2 flex items-center">
            <span className="mr-2">🎯</span>
            Quick Controls
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs library-text-dark">
            <div><kbd className="px-1 py-0.5 bg-amber-100 rounded">WASD</kbd> Move</div>
            <div><kbd className="px-1 py-0.5 bg-amber-100 rounded">Mouse</kbd> Look</div>
            <div><kbd className="px-1 py-0.5 bg-amber-100 rounded">Space</kbd> Jump</div>
            <div><kbd className="px-1 py-0.5 bg-amber-100 rounded">Click</kbd> Select</div>
            <div><kbd className="px-1 py-0.5 bg-amber-100 rounded">ESC</kbd> Menu</div>
            <div><kbd className="px-1 py-0.5 bg-amber-100 rounded">E</kbd> Interact</div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-xs library-text opacity-50">
          <p>Press ESC again to resume • Click outside to close</p>
        </div>
      </div>
    </div>
  );
};

export default GameOverlay;
