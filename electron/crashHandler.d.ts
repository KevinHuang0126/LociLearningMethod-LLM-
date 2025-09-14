export declare class CrashHandler {
    private crashLogDir;
    private isEnabled;
    constructor();
    private ensureCrashLogDirectory;
    private setupCrashReporter;
    private setupProcessHandlers;
    private handleCrash;
    private generateCrashReport;
    private writeCrashLog;
    private showCrashDialog;
    private openCrashLogsFolder;
    private restartApplication;
    private handleGracefulShutdown;
    private cleanup;
    reportError(error: Error, context?: any): void;
    getCrashLogs(): string[];
    getCrashLog(crashId: string): any | null;
    clearOldCrashLogs(maxAge?: number): void;
    disable(): void;
    enable(): void;
}
export default CrashHandler;
