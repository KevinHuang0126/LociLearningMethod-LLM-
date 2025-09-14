var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import { app, dialog, crashReporter } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
var CrashHandler = /** @class */ (function () {
    function CrashHandler() {
        this.isEnabled = true;
        this.crashLogDir = path.join(app.getPath('userData'), 'crash-logs');
        this.ensureCrashLogDirectory();
        this.setupCrashReporter();
        this.setupProcessHandlers();
    }
    CrashHandler.prototype.ensureCrashLogDirectory = function () {
        try {
            if (!fs.existsSync(this.crashLogDir)) {
                fs.mkdirSync(this.crashLogDir, { recursive: true });
            }
        }
        catch (error) {
            console.error('Failed to create crash log directory:', error);
        }
    };
    CrashHandler.prototype.setupCrashReporter = function () {
        if (!this.isEnabled)
            return;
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
        }
        catch (error) {
            console.error('Failed to start crash reporter:', error);
        }
    };
    CrashHandler.prototype.setupProcessHandlers = function () {
        var _this = this;
        // Handle uncaught exceptions
        process.on('uncaughtException', function (error) {
            _this.handleCrash('uncaughtException', error);
        });
        // Handle unhandled promise rejections
        process.on('unhandledRejection', function (reason, promise) {
            var error = reason instanceof Error ? reason : new Error(String(reason));
            _this.handleCrash('unhandledRejection', error, { promise: promise });
        });
        // Handle SIGTERM
        process.on('SIGTERM', function () {
            _this.handleGracefulShutdown('SIGTERM');
        });
        // Handle SIGINT (Ctrl+C)
        process.on('SIGINT', function () {
            _this.handleGracefulShutdown('SIGINT');
        });
        // Handle Windows specific signals
        if (process.platform === 'win32') {
            process.on('SIGHUP', function () {
                _this.handleGracefulShutdown('SIGHUP');
            });
        }
    };
    CrashHandler.prototype.handleCrash = function (type, error, context) {
        return __awaiter(this, void 0, void 0, function () {
            var crashInfo, logError_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        crashInfo = this.generateCrashReport(type, error, context);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        // Write crash log to file
                        return [4 /*yield*/, this.writeCrashLog(crashInfo)];
                    case 2:
                        // Write crash log to file
                        _a.sent();
                        // Show user dialog
                        return [4 /*yield*/, this.showCrashDialog(crashInfo)];
                    case 3:
                        // Show user dialog
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        logError_1 = _a.sent();
                        console.error('Failed to handle crash:', logError_1);
                        return [3 /*break*/, 5];
                    case 5:
                        // Exit the application
                        process.exit(1);
                        return [2 /*return*/];
                }
            });
        });
    };
    CrashHandler.prototype.generateCrashReport = function (type, error, context) {
        var timestamp = new Date().toISOString();
        var crashId = "crash_".concat(Date.now(), "_").concat(Math.random().toString(36).substr(2, 9));
        return {
            crashId: crashId,
            timestamp: timestamp,
            type: type,
            error: {
                name: error.name,
                message: error.message,
                stack: error.stack,
            },
            context: context,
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
    };
    CrashHandler.prototype.writeCrashLog = function (crashInfo) {
        return __awaiter(this, void 0, void 0, function () {
            var filename, filepath, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        filename = "".concat(crashInfo.crashId, ".json");
                        filepath = path.join(this.crashLogDir, filename);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, fs.promises.writeFile(filepath, JSON.stringify(crashInfo, null, 2))];
                    case 2:
                        _a.sent();
                        console.log("Crash log written to: ".concat(filepath));
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        console.error('Failed to write crash log:', error_1);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    CrashHandler.prototype.showCrashDialog = function (crashInfo) {
        return __awaiter(this, void 0, void 0, function () {
            var result, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, dialog.showMessageBox({
                                type: 'error',
                                title: 'Application Crashed',
                                message: 'Loci Learning Method has encountered an unexpected error and needs to close.',
                                detail: "Error: ".concat(crashInfo.error.message, "\n\nCrash ID: ").concat(crashInfo.crashId, "\n\nA crash report has been saved locally. You can find it in your application data folder."),
                                buttons: ['Close', 'Show Crash Logs', 'Restart Application'],
                                defaultId: 0,
                                cancelId: 0,
                            })];
                    case 1:
                        result = _a.sent();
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
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _a.sent();
                        console.error('Failed to show crash dialog:', error_2);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    CrashHandler.prototype.openCrashLogsFolder = function () {
        try {
            var shell = require('electron').shell;
            shell.openPath(this.crashLogDir);
        }
        catch (error) {
            console.error('Failed to open crash logs folder:', error);
        }
    };
    CrashHandler.prototype.restartApplication = function () {
        try {
            app.relaunch();
            app.exit(0);
        }
        catch (error) {
            console.error('Failed to restart application:', error);
        }
    };
    CrashHandler.prototype.handleGracefulShutdown = function (signal) {
        console.log("Received ".concat(signal, ", shutting down gracefully..."));
        // Perform cleanup operations here
        this.cleanup();
        // Exit the application
        process.exit(0);
    };
    CrashHandler.prototype.cleanup = function () {
        // Cleanup operations before shutdown
        console.log('Performing cleanup operations...');
        // Close database connections, save state, etc.
        // This would be called from the main process
    };
    // Public methods for manual crash reporting
    CrashHandler.prototype.reportError = function (error, context) {
        var crashInfo = this.generateCrashReport('manual', error, context);
        this.writeCrashLog(crashInfo);
    };
    CrashHandler.prototype.getCrashLogs = function () {
        try {
            var files = fs.readdirSync(this.crashLogDir);
            return files.filter(function (file) { return file.endsWith('.json'); });
        }
        catch (error) {
            console.error('Failed to read crash logs:', error);
            return [];
        }
    };
    CrashHandler.prototype.getCrashLog = function (crashId) {
        try {
            var filepath = path.join(this.crashLogDir, "".concat(crashId, ".json"));
            var content = fs.readFileSync(filepath, 'utf8');
            return JSON.parse(content);
        }
        catch (error) {
            console.error('Failed to read crash log:', error);
            return null;
        }
    };
    CrashHandler.prototype.clearOldCrashLogs = function (maxAge) {
        var _this = this;
        if (maxAge === void 0) { maxAge = 30 * 24 * 60 * 60 * 1000; }
        try {
            var files = fs.readdirSync(this.crashLogDir);
            var now_1 = Date.now();
            files.forEach(function (file) {
                var filepath = path.join(_this.crashLogDir, file);
                var stats = fs.statSync(filepath);
                if (now_1 - stats.mtime.getTime() > maxAge) {
                    fs.unlinkSync(filepath);
                    console.log("Deleted old crash log: ".concat(file));
                }
            });
        }
        catch (error) {
            console.error('Failed to clear old crash logs:', error);
        }
    };
    CrashHandler.prototype.disable = function () {
        this.isEnabled = false;
    };
    CrashHandler.prototype.enable = function () {
        this.isEnabled = true;
    };
    return CrashHandler;
}());
export { CrashHandler };
export default CrashHandler;
