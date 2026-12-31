// Checks who can call each endpoint. Reads the whole folder, so new files are covered without changes here.
import { readdirSync } from 'node:fs';
import { app } from '@azure/functions';
import { expect, it, vi } from 'vitest';

vi.mock('@azure/functions', async (importOriginal) => {
  const azure = await importOriginal<typeof import('@azure/functions')>();
  vi.spyOn(azure.app, 'http').mockReturnValue();
  return azure;
});

it('requires a key on every endpoint except the health check', async () => {
  const files = readdirSync(import.meta.dirname).filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'));
  // Importing a module registers its endpoints.
  for (const file of files) await import(/* @vite-ignore */ `./${file}`);

  const registered = vi.mocked(app.http).mock.calls;
  expect(registered.length).toBeGreaterThanOrEqual(files.length);
  const open = registered.filter(([, { authLevel }]) => authLevel !== 'function').map(([name]) => name);
  expect(open).toEqual(['health']);
  // Loading every library takes longer than the default 5 seconds on a busy machine.
}, 30_000);
