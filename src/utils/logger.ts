/**
 * Logger utility for MCP server
 *
 * CRITICAL: Never writes to stdout in STDIO transport mode!
 * All logs go to stderr to avoid corrupting JSON-RPC messages.
 */

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

export class Logger {
  private level: LogLevel;
  private name: string;

  constructor(name: string, level: LogLevel = LogLevel.INFO) {
    this.name = name;
    this.level = level;
  }

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  private log(level: LogLevel, levelName: string, message: string, data?: unknown): void {
    if (level > this.level) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logEntry: Record<string, unknown> = {
      timestamp,
      level: levelName,
      name: this.name,
      message,
    };

    if (data !== undefined) {
      logEntry.data = data;
    }

    // ALWAYS write to stderr, NEVER stdout
    process.stderr.write(JSON.stringify(logEntry) + '\n');
  }

  error(message: string, data?: unknown): void {
    this.log(LogLevel.ERROR, 'ERROR', message, data);
  }

  warn(message: string, data?: unknown): void {
    this.log(LogLevel.WARN, 'WARN', message, data);
  }

  info(message: string, data?: unknown): void {
    this.log(LogLevel.INFO, 'INFO', message, data);
  }

  debug(message: string, data?: unknown): void {
    this.log(LogLevel.DEBUG, 'DEBUG', message, data);
  }
}

// Create default logger instance
export const logger = new Logger('startos-sdk-mcp');

// Set log level from environment variable
const envLevel = process.env.LOG_LEVEL?.toUpperCase();
if (envLevel && envLevel in LogLevel) {
  logger.setLevel(LogLevel[envLevel as keyof typeof LogLevel]);
}
