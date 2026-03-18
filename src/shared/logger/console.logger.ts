import { Logger } from "../contracts/logger.interface";

export class ConsoleLogger implements Logger {
  info(message: string, context?: Record<string, unknown>): void {
    console.log(`[INFO] ${message}`, context ?? {});
  }

  warn(message: string, context?: Record<string, unknown>): void {
    console.warn(`[WARN] ${message}`, context ?? {});
  }

  error(message: string, context?: Record<string, unknown>): void {
    console.error(`[ERROR] ${message}`, context ?? {});
  }

  success(message: string, context?: Record<string, unknown>): void {
    console.log(`[SUCCESS] ${message}`, context ?? {});
  }
}
