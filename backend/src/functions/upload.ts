// POST /api/upload: stores one photo sent as the "photo" field of a multipart form.
// Records keep the returned photoName; photoUrl is a temporary link for previewing it.
import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { removePhotoMetadata } from '../services/photoCleaner.js';
import { createPhotoUrl, detectPhotoExtension, savePhoto } from '../services/photoStorage.js';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
// Multipart boundaries and headers add a little on top of the photo itself.
const MAX_REQUEST_BYTES = MAX_PHOTO_BYTES + 10 * 1024;

const fail = (status: number, error: string): HttpResponseInit => ({ status, jsonBody: { error } });
const tooLarge = () => fail(413, 'The photo must be 5 MB or smaller');

export async function upload(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  // Reject oversized requests before parsing them.
  if (Number(request.headers.get('content-length')) > MAX_REQUEST_BYTES) return tooLarge();

  let photo;
  try {
    photo = (await request.formData()).get('photo');
  } catch {
    return fail(400, 'Send the photo as multipart/form-data');
  }
  if (!photo || typeof photo === 'string') return fail(400, 'Missing file field: photo');
  if (photo.size > MAX_PHOTO_BYTES) return tooLarge();

  const bytes = Buffer.from(await photo.arrayBuffer());
  const extension = detectPhotoExtension(bytes);
  if (!extension) return fail(415, 'The photo must be a JPEG, PNG or WebP image');

  let cleaned;
  try {
    cleaned = await removePhotoMetadata(bytes);
  } catch (error) {
    context.warn('Photo could not be processed', error);
    return fail(415, 'The photo is damaged or its dimensions are too large');
  }

  try {
    const photoName = await savePhoto(cleaned, extension);
    return { status: 201, jsonBody: { photoName, photoUrl: await createPhotoUrl(photoName) } };
  } catch (error) {
    context.error('Photo upload failed', error);
    return fail(503, 'Photo storage is unavailable');
  }
}

// Azure rejects calls without the function key. The key must never reach the frontend, where anyone
// could read it, so Epic 3 must replace it with withAuth before the app can upload photos online.
app.http('upload', { methods: ['POST'], authLevel: 'function', handler: upload });
