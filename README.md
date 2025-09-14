# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

### Core Functionality
- **3D Library Environment**: Navigate through a beautiful 3D space with floating notes and organized shelves
- **Interactive Note Management**: Create, edit, and organize notes in a spatial environment
- **Real-time Collaboration**: Share and collaborate on notes with Y.js integration
- **Local-first Architecture**: All data stored locally with SQLite for privacy and performance
- **Rich Text Editing**: Full-featured note editor with markdown support

### Technical Features
- **Cross-platform Desktop App**: Built with Electron for Windows, macOS, and Linux
- **Modern UI**: Responsive design with Tailwind CSS and dark mode support
- **Auto-updates**: Seamless application updates with electron-updater
- **Analytics**: Optional usage analytics with PostHog integration
- **Crash Reporting**: Comprehensive error handling and crash reporting
- **Testing Suite**: Full test coverage with Jest

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd LociLearningMethod
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional)
   ```bash
   cp .env.example .env
   # Edit .env with your PostHog API key if you want analytics
   ```

4. **Start development server**
   ```bash
   npm run electron:dev
   ```

### Building for Production

```bash
# Build the application
npm run build

# Package for distribution
npm run electron:build
```

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React 18 + TypeScript + Vite
- **3D Graphics**: Three.js + React Three Fiber + Drei
- **State Management**: Zustand
- **Database**: SQLite with better-sqlite3
- **Styling**: Tailwind CSS + PostCSS
- **Desktop Framework**: Electron
- **Real-time Collaboration**: Y.js
- **Testing**: Jest + React Testing Library
- **Analytics**: PostHog (optional)
- **Build Tool**: electron-builder

### Project Structure
```
├── electron/           # Electron main process
│   ├── main.ts        # Main process entry point
│   ├── preload.ts     # Preload script for IPC
│   ├── database.ts    # SQLite database service
│   └── crashHandler.ts # Error handling and crash reporting
├── src/               # React renderer process
│   ├── components/    # React components
│   │   ├── Library3D.tsx    # 3D library interface
│   │   └── NoteEditor.tsx   # Note editing interface
│   ├── services/      # Business logic services
│   │   ├── analytics.ts     # PostHog analytics
│   │   └── collaboration.ts # Y.js collaboration
│   ├── store/         # Zustand state management
│   └── __tests__/     # Test files
├── dist-electron/     # Built Electron files
├── release/          # Packaged applications
└── public/           # Static assets
```

## 🎮 Usage

### Navigation
- **Mouse**: Click and drag to rotate the camera
- **Scroll**: Zoom in and out of the 3D environment
- **Click Notes**: Select and interact with floating notes
- **Click Shelves**: Organize notes on virtual shelves

### Creating Content
1. **New Note**: Click the "+" button in the 3D interface
2. **Edit Note**: Double-click any note to open the editor
3. **Create Shelf**: Use the shelf creation tool to organize notes
4. **Tags**: Add tags to notes for better organization

### Collaboration
- Real-time collaboration is built-in with Y.js
- Changes sync automatically between connected clients
- Conflict resolution handled automatically

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 📊 Analytics (Optional)

The application includes optional analytics with PostHog:

1. Sign up at [PostHog](https://app.posthog.com)
2. Get your API key from project settings
3. Add to your `.env` file:
   ```
   VITE_POSTHOG_API_KEY=your_api_key_here
   VITE_POSTHOG_HOST=https://app.posthog.com
   ```

Analytics are disabled by default in development mode.

## 🔧 Development

### Available Scripts
- `npm run dev` - Start Vite development server
- `npm run electron:dev` - Start Electron in development mode
- `npm run electron:start` - Start built Electron app
- `npm run build` - Build for production
- `npm run electron:build` - Package application
- `npm run lint` - Run ESLint
- `npm test` - Run tests

### Database Schema
The application uses SQLite with the following tables:
- `notes` - Store note content, metadata, and 3D positions
- `shelves` - Virtual shelves for organizing notes
- `shelf_notes` - Many-to-many relationship between shelves and notes

### IPC Communication
Secure communication between Electron main and renderer processes:
- Database operations via `window.electronAPI.db.*`
- Auto-updater controls via `window.electronAPI.updater.*`

## 🚢 Distribution

### Packaging
The application is configured with electron-builder for cross-platform distribution:
- **macOS**: `.dmg` and `.app` formats
- **Windows**: `.exe` installer
- **Linux**: `.AppImage` and `.deb` packages

### Auto-updates
Automatic updates are configured with electron-updater:
- Checks for updates on startup
- Downloads updates in background
- Prompts user to install when ready

## 🛠️ Troubleshooting

### Common Issues

**Build Errors**
- Ensure Node.js 18+ is installed
- Clear `node_modules` and reinstall dependencies
- Check for TypeScript errors with `npm run lint`

**Database Issues**
- Database files are stored in the user data directory
- Delete the database file to reset (will lose data)
- Check file permissions in the user data folder

**3D Performance**
- Ensure hardware acceleration is enabled
- Update graphics drivers
- Reduce the number of visible notes for better performance

### Crash Reports
Crash reports are automatically saved to:
- **macOS**: `~/Library/Application Support/Loci Learning Method/crash-logs/`
- **Windows**: `%APPDATA%/Loci Learning Method/crash-logs/`
- **Linux**: `~/.config/Loci Learning Method/crash-logs/`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- Three.js community for 3D graphics capabilities
- Electron team for the desktop framework
- React Three Fiber for React integration
- Y.js for real-time collaboration
- All other open-source contributors

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
