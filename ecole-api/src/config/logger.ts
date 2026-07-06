import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStream } from 'rotating-file-stream';
import { env } from './env.js';
import type { FastifyLoggerInstance } from 'fastify';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const projectRoot = path.resolve(currentDir, '../..');
const logsDir = path.resolve(projectRoot, 'logs');

function ensureLogsDirectory(): void {
  mkdirSync(logsDir, { recursive: true });
}

/**
 * Returns the logger configuration for Fastify.
 *
 * Development uses pino-pretty for readable console output.
 * Production writes rotating files under ./logs in JSON format.
 */
export function createLoggerConfig() {
  if (env.IS_PRODUCTION) {
    ensureLogsDirectory();

    return {
      level: env.LOG_LEVEL,
      stream: createStream('app.log', {
        path: logsDir,
        interval: '1d',
        intervalBoundary: true,
        intervalUTC: true,
        maxFiles: 30,
        compress: 'gzip',
      }),
    } as FastifyLoggerInstance;
  }

  return {
    level: env.LOG_LEVEL,
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    },
  };
}
