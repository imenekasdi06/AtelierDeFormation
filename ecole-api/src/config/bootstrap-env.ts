import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const projectRoot = path.resolve(currentDir, '../..');

function loadEnvFile(fileName: string): void {
  const filePath = path.join(projectRoot, fileName);
  if (existsSync(filePath)) {
    dotenv.config({ path: filePath, override: true });
  }
}

const originalEnv = new Map<string, string | undefined>(
  Object.entries(process.env) as Array<[string, string | undefined]>,
);

const nodeEnv = process.env.NODE_ENV ?? 'development';

if (nodeEnv === 'production') {
  loadEnvFile('.env');
  loadEnvFile('.env.production');
  loadEnvFile('.env.production.local');
  loadEnvFile('.env.local');
} else if (nodeEnv === 'test') {
  loadEnvFile('.env');
  loadEnvFile('.env.local');
  loadEnvFile('.env.test');
  loadEnvFile('.env.test.local');
} else {
  loadEnvFile('.env');
  loadEnvFile('.env.development');
  loadEnvFile('.env.development.local');
  loadEnvFile('.env.local');
}

for (const [key, value] of originalEnv.entries()) {
  if (value !== undefined) {
    process.env[key] = value;
  }
}