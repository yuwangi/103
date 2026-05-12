/**
 * 日志工具类
 * 支持不同级别的日志记录，便于开发和调试
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
}

class Logger {
  private isDevelopment = import.meta.env.DEV;

  private formatTimestamp(): string {
    const now = new Date();
    return now.toISOString();
  }

  private log(level: LogLevel, message: string, data?: any): void {
    const entry: LogEntry = {
      timestamp: this.formatTimestamp(),
      level,
      message,
      data,
    };

    const prefix = `[${entry.timestamp}] [${level}]`;
    const fullMessage = `${prefix} ${message}`;

    switch (level) {
      case LogLevel.DEBUG:
        if (this.isDevelopment) {
          console.debug(fullMessage, data || '');
        }
        break;
      case LogLevel.INFO:
        console.info(fullMessage, data || '');
        break;
      case LogLevel.WARNING:
        console.warn(fullMessage, data || '');
        break;
      case LogLevel.ERROR:
        console.error(fullMessage, data || '');
        break;
    }
  }

  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: any): void {
    this.log(LogLevel.WARNING, message, data);
  }

  error(message: string, data?: any): void {
    this.log(LogLevel.ERROR, message, data);
  }
}

export const logger = new Logger();
