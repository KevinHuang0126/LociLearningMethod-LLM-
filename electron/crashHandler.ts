import { app, dialog, crashReporter } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export class CrashHandler {
  private crashLogDir: string;
  private isEnabled: boolean = true;

  constructor() {
    this.crashLogDir = path.join(app.getPath('userData'), 'crash-logs');
    this.ensureCrashLogDirectory();
    this.setupCrashReporter();
    this.setupProcessHandlers();
  }

  private ensureCrashLogDirectory() {
    try {
      if (!fs.existsSync(this.crashLogDir)) {
        fs.mkdirSync(this.crashLogDir, { recursive: true });
      }
    } catch (error) {
      console.error('Failed to create crash log directory:', error);
    }
  }

  private setupCrashReporter() {
    if (!this.isEnabled) return;

    try {
      crashReporter.start({
        productName: 'Loci Learning Method',
        companyName: 'Loci Learning',
        submitURL: '', // We'll handle crashes locally
        uploadToServer: false,
        ignoreSystemCrashHandler: false,
        rateLimit: true,
        compress: true,
      });
    } catch (error) {
      console.error('Failed to start crash reporter:', error);
    }
  }

  private setupProcessHandlers() {
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      this.handleCrash('uncaughtException', error);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      this.handleCrash('unhandledRejection', error, { promise });
    });

    // Handle SIGTERM
    process.on('SIGTERM', () => {
      this.handleGracefulShutdown('SIGTERM');
    });

    // Handle SIGINT (Ctrl+C)
    process.on('SIGINT', () => {
      this.handleGracefulShutdown('SIGINT');
    });

    // Handle Windows specific signals
    if (process.platform === 'win32') {
      process.on('SIGHUP', () => {
        this.handleGracefulShutdown('SIGHUP');
      });
    }
  }

  private async handleCrash(type: string, error: Error, context?: any) {
    const crashInfo = this.generateCrashReport(type, error, context);
    
    try {
      // Write crash log to file
      await this.writeCrashLog(crashInfo);
      
      // Show user dialog
      await this.showCrashDialog(crashInfo);
      
    } catch (logError) {
      console.error('Failed to handle crash:', logError);
    }

    // Exit the application
    process.exit(1);
  }

  private generateCrashReport(type: string, error: Error, context?: any) {
    const timestamp = new Date().toISOString();
    const crashId = `crash_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      crashId,
      timestamp,
      type,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      context,
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        electronVersion: process.versions.electron,
        appVersion: app.getVersion(),
        totalMemory: os.totalmem(),
        freeMemory: os.freemem(),
        uptime: process.uptime(),
      },
      environment: {
        NODE_ENV: process.env.NODE_ENV,
        userDataPath: app.getPath('userData'),
        appPath: app.getAppPath(),
      },
    };
  }

  private async writeCrashLog(crashInfo: any): Promise<void> {
    const filename = `${crashInfo.crashId}.json`;
    const filepath = path.join(this.crashLogDir, filename);

    try {
      await fs.promises.writeFile(filepath, JSON.stringify(crashInfo, null, 2));
      console.log(`Crash log written to: ${filepath}`);
    } catch (error) {
      console.error('Failed to write crash log:', error);
    }
  }

  private async showCrashDialog(crashInfo: any): Promise<void> {
    try {
      const result = await dialog.showMessageBox({
        type: 'error',
        title: 'Application Crashed',
        message: 'Loci Learning Method has encountered an unexpected error and needs to close.',
        detail: `Error: ${crashInfo.error.message}\n\nCrash ID: ${crashInfo.crashId}\n\nA crash report has been saved locally. You can find it in your application data folder.`,
        buttons: ['Close', 'Show Crash Logs', 'Restart Application'],
        defaultId: 0,
        cancelId: 0,
      });

      switch (result.response) {
        case 1: // Show Crash Logs
          this.openCrashLogsFolder();
          break;
        case 2: // Restart Application
          this.restartApplication();
          break;
        default:
          // Close (do nothing, app will exit)
          break;
      }
    } catch (error) {
      console.error('Failed to show crash dialog:', error);
    }
  }

  private openCrashLogsFolder() {
    try {
      const { shell } = require('electron');
      shell.openPath(this.crashLogDir);
    } catch (error) {
      console.error('Failed to open crash logs folder:', error);
    }
  }

  private restartApplication() {
    try {
      app.relaunch();
      app.exit(0);
    } catch (error) {
      console.error('Failed to restart application:', error);
    }
  }

  private handleGracefulShutdown(signal: string) {
    console.log(`Received ${signal}, shutting down gracefully...`);
    
    // Perform cleanup operations here
    this.cleanup();
    
    // Exit the application
    process.exit(0);
  }

  private cleanup() {
    // Cleanup operations before shutdown
    console.log('Performing cleanup operations...');
    
    // Close database connections, save state, etc.
    // This would be called from the main process
  }

  // Public methods for manual crash reporting
  public reportError(error: Error, context?: any) {
    const crashInfo = this.generateCrashReport('manual', error, context);
    this.writeCrashLog(crashInfo);
  }

  public getCrashLogs(): string[] {
    try {
      const files = fs.readdirSync(this.crashLogDir);
      return files.filter(file => file.endsWith('.json'));
    } catch (error) {
      console.error('Failed to read crash logs:', error);
      return [];
    }
  }

  public getCrashLog(crashId: string): any | null {
    try {
      const filepath = path.join(this.crashLogDir, `${crashId}.json`);
      const content = fs.readFileSync(filepath, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      console.error('Failed to read crash log:', error);
      return null;
    }
  }

  public clearOldCrashLogs(maxAge: number = 30 * 24 * 60 * 60 * 1000) { // 30 days
    try {
      const files = fs.readdirSync(this.crashLogDir);
      const now = Date.now();

      files.forEach(file => {
        const filepath = path.join(this.crashLogDir, file);
        const stats = fs.statSync(filepath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          fs.unlinkSync(filepath);
          console.log(`Deleted old crash log: ${file}`);
        }
      });
    } catch (error) {
      console.error('Failed to clear old crash logs:', error);
    }
  }

  public disable() {
    this.isEnabled = false;
  }

  public enable() {
    this.isEnabled = true;
  }
}

export default CrashHandler;
