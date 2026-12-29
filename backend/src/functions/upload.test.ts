// Tests for upload validation and responses, with storage mocked.
import { app, HttpRequest, type InvocationContext } from '@azure/functions';
import sharp from 'sharp';
import { beforeEach, expect, it, vi } from 'vitest';
import { savePhoto } from '../services/photoStorage.js';
import { upload } from './upload.js';

// Records how the endpoint is registered, which happens when upload.ts is imported.
vi.mock('@azure/functions', async (importOriginal) => {
  const azure = await importOriginal<typeof import('@azure/functions')>();
  vi.spyOn(azure.app, 'http').mockReturnValue();
  return azure;
});
vi.mock('../services/photoStorage.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../services/photoStorage.js')>()),
  savePhoto: vi.fn(),
  createPhotoUrl: vi.fn(async (name: string) => `https://storage.test/${name}?sig=x`),
}));

// Copied now because Vitest clears recorded calls before each test.
const registrations = [...vi.mocked(app.http).mock.calls];

const MB = 1024 * 1024;
const context = { error: vi.fn(), warn: vi.fn() } as unknown as InvocationContext;

const image = await sharp({ create: { width: 10, height: 10, channels: 3, background: 'red' } })
  .withExif({ IFD0: { Make: 'PhoneBrand' } })
  .jpeg()
  .toBuffer();

/** A real JPEG with metadata, padded to the given size. */
const jpeg = (size = image.length) => {
  const bytes = new Uint8Array(size);
  bytes.set(image);
  return bytes;
};

/** Sends a form the way a browser would encode it. */
async function send(field: string, value: Blob | string) {
  const form = new FormData();
  form.append(field, value);
  const encoded = new Response(form);
  const body = new Uint8Array(await encoded.arrayBuffer());
  const headers = { 'content-type': encoded.headers.get('content-type')!, 'content-length': String(body.length) };
  return upload(new HttpRequest({ method: 'POST', url: 'http://localhost/api/upload', headers, body: { bytes: body } }), context);
}

beforeEach(() => {
  vi.mocked(savePhoto).mockReset().mockResolvedValue('new.jpg');
});

it('cannot be called without a key', () => {
  expect(registrations).toEqual([['upload', expect.objectContaining({ authLevel: 'function' })]]);
});

it('stores a photo and returns its name and link', async () => {
  // The declared type is wrong on purpose: only the content counts.
  const response = await send('photo', new Blob([jpeg()], { type: 'text/plain' }));
  expect(response).toEqual({
    status: 201,
    jsonBody: { photoName: 'new.jpg', photoUrl: 'https://storage.test/new.jpg?sig=x' },
  });
  expect(savePhoto).toHaveBeenCalledWith(expect.any(Buffer), 'jpg');
});

it('stores the photo without its metadata', async () => {
  expect(image.includes('PhoneBrand')).toBe(true);
  await send('photo', new Blob([jpeg()]));
  const [stored] = vi.mocked(savePhoto).mock.calls[0];
  expect(stored.includes('PhoneBrand')).toBe(false);
});

it('accepts exactly 5 MB', async () => {
  expect((await send('photo', new Blob([jpeg(5 * MB)]))).status).toBe(201);
});

it.each([
  ['a photo one byte over 5 MB', 413, 'photo', new Blob([jpeg(5 * MB + 1)])],
  ['a much larger request', 413, 'photo', new Blob([jpeg(6 * MB)])],
  ['a file that only claims to be an image', 415, 'photo', new Blob(['<script>'], { type: 'image/png' })],
  ['a damaged image', 415, 'photo', new Blob([new Uint8Array([0xff, 0xd8, 0xff])])],
  ['an empty file', 415, 'photo', new Blob([])],
  ['text instead of a file', 400, 'photo', 'hello'],
  ['the wrong field name', 400, 'file', new Blob([jpeg()])],
])('rejects %s', async (_case, status, field, value) => {
  expect((await send(field, value)).status).toBe(status);
  expect(savePhoto).not.toHaveBeenCalled();
});

it('rejects a body that is not a form', async () => {
  const request = new HttpRequest({ method: 'POST', url: 'http://localhost/api/upload', body: { string: '{}' } });
  expect((await upload(request, context)).status).toBe(400);
});

it('hides storage errors from the response', async () => {
  vi.mocked(savePhoto).mockRejectedValue(new Error('secret account name'));
  const response = await send('photo', new Blob([jpeg()]));
  expect(response).toEqual({ status: 503, jsonBody: { error: 'Photo storage is unavailable' } });
});
