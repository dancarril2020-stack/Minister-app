// Tests for connection reuse and recovery, with the MongoDB driver mocked.
import { beforeEach, expect, it, vi } from 'vitest';

const { connect, close, createIndex } = vi.hoisted(() => ({ connect: vi.fn(), close: vi.fn(), createIndex: vi.fn() }));

vi.mock('mongodb', () => ({
  MongoClient: class {
    connect = () => connect(this);
    close = close;
    db = (name: string) => ({ name, collection: () => ({ createIndex }) });
  },
}));

let getDatabase: typeof import('./database.js').getDatabase;

beforeEach(async () => {
  vi.stubEnv('COSMOS_CONNECTION_STRING', 'mongodb://localhost');
  vi.stubEnv('COSMOS_DATABASE_NAME', 'test');
  connect.mockReset().mockImplementation(async (client) => client);
  close.mockReset();
  // The connection is cached in the module, so each test needs a fresh copy.
  vi.resetModules();
  ({ getDatabase } = await import('./database.js'));
});

it('shares one connection between concurrent requests', async () => {
  const [first] = await Promise.all([getDatabase(), getDatabase()]);
  await getDatabase();
  expect(first).toMatchObject({ name: 'test' });
  expect(connect).toHaveBeenCalledTimes(1);
});

it('closes a failed client and retries on the next request', async () => {
  connect.mockRejectedValueOnce(new Error('unreachable'));
  await expect(getDatabase()).rejects.toThrow('unreachable');
  expect(close).toHaveBeenCalledTimes(1);
  await expect(getDatabase()).resolves.toMatchObject({ name: 'test' });
});
