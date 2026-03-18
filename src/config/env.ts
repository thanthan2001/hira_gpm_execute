import dotenv from "dotenv";
import { ConfigurationError } from "../shared/errors/configuration.error";

dotenv.config();

export interface AppConfig {
  appEnv: string;
  botId: string;
  xUsername: string;
  xPassword: string;
  xTwoFactorCode?: string;
  YOUTUBE_PROFILE_NAME?: string;
  YOUTUBE_URL?: string;
  MIN_VIEW_DURATION?: number;
  MAX_VIEW_DURATION?: number;
  PROJECT_IDS?: string;
  PROJECT_CONCURRENCY?: number;
}

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value || value.trim().length === 0) {
    throw new ConfigurationError(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function loadConfig(): AppConfig {
  return {
    appEnv: process.env.APP_ENV ?? "development",
    botId: process.env.BOT_ID ?? "bot-default",
    xUsername: process.env.X_USERNAME ?? "",
    xPassword: process.env.X_PASSWORD ?? "",
    xTwoFactorCode: process.env.X_2FA_CODE,
    YOUTUBE_PROFILE_NAME: process.env.YOUTUBE_PROFILE_NAME,
    YOUTUBE_URL: process.env.YOUTUBE_URL,
    MIN_VIEW_DURATION: process.env.MIN_VIEW_DURATION
      ? parseInt(process.env.MIN_VIEW_DURATION, 10)
      : undefined,
    MAX_VIEW_DURATION: process.env.MAX_VIEW_DURATION
      ? parseInt(process.env.MAX_VIEW_DURATION, 10)
      : undefined,
    PROJECT_IDS: process.env.PROJECT_IDS,
    PROJECT_CONCURRENCY: process.env.PROJECT_CONCURRENCY
      ? parseInt(process.env.PROJECT_CONCURRENCY, 10)
      : undefined,
  };
}
