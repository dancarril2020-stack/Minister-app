// Tests for required settings.
import { afterEach, expect, it, vi } from 'vitest';
import { getDatabaseConfig, getStorageConfig } from './config.js';

afterEach(() => vi.unstubAllEnvs());

it('returns the database settings', () => {
  vi.stubEnv('COSMOS_CONNECTION_STRING', 'mongodb://localhost');
  vi.stubEnv('COSMOS_DATABASE_NAME', 'test');
  expect(getDatabaseConfig()).toEqual({ connectionString: 'mongodb://localhost', databaseName: 'test' });
});

it.each([undefined, '', '  '])('names the missing setting when it is %j', (value) => {
  vi.stubEnv('STORAGE_CONNECTION_STRING', value);
  expect(() => getStorageConfig()).toThrow('Missing required setting: STORAGE_CONNECTION_STRING');
});
