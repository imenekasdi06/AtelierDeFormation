/**
 * Environment variable configuration.
 * All env vars are validated at startup — the app will crash fast on misconfiguration.
 * Never access process.env directly in application code; always import from this module.
 */

import './bootstrap-env.js';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getEnv(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

function getEnvInt(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (!value) return defaultValue;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be an integer, got: ${value}`);
  }
  return parsed;
}

function getEnvBool(key: string, defaultValue: boolean): boolean {
  const value = process.env[key];
  if (!value) return defaultValue;
  return value === 'true' || value === '1';
}

// Validate all required vars at module load time
export const env = {
  // Database
  DATABASE_URL: requireEnv('DATABASE_URL'),

  // JWT
  JWT_SECRET: requireEnv('JWT_SECRET'),
  JWT_REFRESH_SECRET: requireEnv('JWT_REFRESH_SECRET'),
  JWT_ACCESS_EXPIRES_IN: getEnv('JWT_ACCESS_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: getEnv('JWT_REFRESH_EXPIRES_IN', '7d'),

  // Server
  PORT: getEnvInt('PORT', 3001),
  HOST: getEnv('HOST', '0.0.0.0'),
  NODE_ENV: getEnv('NODE_ENV', 'development'),
  LOG_LEVEL: getEnv('LOG_LEVEL', 'info'),

  // CORS
  ALLOWED_ORIGINS: getEnv('ALLOWED_ORIGINS', 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),

  // Email
  SMTP_HOST: getEnv('SMTP_HOST', 'localhost'),
  SMTP_PORT: getEnvInt('SMTP_PORT', 1025),
  SMTP_SECURE: getEnvBool('SMTP_SECURE', false),
  SMTP_USER: getEnv('SMTP_USER', ''),
  SMTP_PASSWORD: getEnv('SMTP_PASSWORD', ''),
  SMTP_FROM: getEnv('SMTP_FROM', '"Lady Academy" <noreply@ladyacademy.dz>'),

  // App
  APP_NAME: getEnv('APP_NAME', 'Lady Academy'),
  APP_URL: getEnv('APP_URL', 'http://localhost:3000'),
  API_URL: getEnv('API_URL', 'http://localhost:3001'),

  // Derived
  get IS_PRODUCTION() {
    return this.NODE_ENV === 'production';
  },
  get IS_DEVELOPMENT() {
    return this.NODE_ENV === 'development';
  },
  get IS_TEST() {
    return this.NODE_ENV === 'test';
  },
} as const;
