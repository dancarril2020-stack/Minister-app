// Tests for image detection and temporary links. Neither needs a running storage service.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { photoName as photoNameSchema } from '../models/common.js';
import { createPhotoUrl, detectPhotoExtension } from './photoStorage.js';

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-26T12:00:00Z') });
  vi.stubEnv('STORAGE_CONNECTION_STRING', 'UseDevelopmentStorage=true');
  vi.stubEnv('STORAGE_CONTAINER_NAME', 'family-photos');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it.each([
  ['jpg', Buffer.from([0xff, 0xd8, 0xff, 0xe0])],
  ['png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  ['webp', Buffer.from('RIFF1234WEBP', 'latin1')],
  [undefined, Buffer.from('<svg onload="alert(1)">')],
  [undefined, Buffer.from('RIFF1234WAVE', 'latin1')],
  [undefined, Buffer.alloc(0)],
])('detects %s', (expected, bytes) => {
  expect(detectPhotoExtension(bytes)).toBe(expected);
});

it('creates a read-only link to one photo that expires in an hour', async () => {
  const url = new URL(await createPhotoUrl('a.jpg'));
  expect(url.pathname).toMatch(/\/family-photos\/a\.jpg$/);
  expect(url.searchParams.get('sp')).toBe('r');
  expect(url.searchParams.get('sr')).toBe('b');
  expect(url.searchParams.get('se')).toBe('2026-12-26T13:00:00Z');
});

it.each([
  ['only HTTPS in Azure', 'https', 'DefaultEndpointsProtocol=https;AccountName=example;AccountKey=ZmFrZQ==;EndpointSuffix=core.windows.net'],
  ['only HTTPS even if Azure is misconfigured', 'https', 'DefaultEndpointsProtocol=http;AccountName=example;AccountKey=ZmFrZQ==;EndpointSuffix=core.windows.net'],
  ['HTTP with the local emulator', 'https,http', 'UseDevelopmentStorage=true'],
])('allows %s', async (_case, protocol, connectionString) => {
  vi.stubEnv('STORAGE_CONNECTION_STRING', connectionString);
  expect(new URL(await createPhotoUrl('a.jpg')).searchParams.get('spr')).toBe(protocol);
});

it('generates names that the data models accept', () => {
  expect(photoNameSchema.safeParse(`${crypto.randomUUID()}.webp`).success).toBe(true);
});
