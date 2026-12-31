// Stores photos in a private Azure Blob Storage container and creates temporary links to them.
import { randomUUID } from 'node:crypto';
import { BlobSASPermissions, BlobServiceClient, SASProtocol, type ContainerClient } from '@azure/storage-blob';
import { getStorageConfig } from './config.js';

const LINK_LIFETIME_MS = 60 * 60 * 1000;
// The fixed account name of Azurite, the local emulator, which has no HTTPS.
const EMULATOR_ACCOUNT = 'devstoreaccount1';

const CONTENT_TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const;
export type PhotoExtension = keyof typeof CONTENT_TYPES;

let readyContainer: Promise<ContainerClient> | undefined;

function getContainer(): ContainerClient {
  const { connectionString, containerName } = getStorageConfig();
  return BlobServiceClient.fromConnectionString(connectionString, {
    // Fail within seconds instead of holding the request through the SDK's long default retries.
    retryOptions: { maxTries: 2, tryTimeoutInMs: 10_000 },
  }).getContainerClient(containerName);
}

/** Creates the container on first use. Without an access option, Azure keeps it private. */
function getReadyContainer(): Promise<ContainerClient> {
  readyContainer ??= (async () => {
    const container = getContainer();
    await container.createIfNotExists();
    return container;
  })().catch((error: unknown) => {
    // Forget the failure so the next upload can retry.
    readyContainer = undefined;
    throw error;
  });
  return readyContainer;
}

/** Identifies the image from its first bytes, because file names and headers can lie. */
export function detectPhotoExtension(bytes: Buffer): PhotoExtension | undefined {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return undefined;
}

/** Saves a photo under a random name, so names never reveal who is in it, and returns that name. */
export async function savePhoto(bytes: Buffer, extension: PhotoExtension): Promise<string> {
  const container = await getReadyContainer();
  const photoName = `${randomUUID()}.${extension}`;
  await container.getBlockBlobClient(photoName).uploadData(bytes, {
    blobHTTPHeaders: { blobContentType: CONTENT_TYPES[extension] },
  });
  return photoName;
}

/** Deletes a photo. Does nothing if it is already gone. */
export async function deletePhoto(photoName: string): Promise<void> {
  await getContainer().getBlobClient(photoName).deleteIfExists();
}

/** Returns a read-only, HTTPS-only link to one photo that stops working after an hour. */
export function createPhotoUrl(photoName: string): Promise<string> {
  const blob = getContainer().getBlobClient(photoName);
  return blob.generateSasUrl({
    permissions: BlobSASPermissions.parse('r'),
    expiresOn: new Date(Date.now() + LINK_LIFETIME_MS),
    protocol: blob.accountName === EMULATOR_ACCOUNT ? SASProtocol.HttpsAndHttp : SASProtocol.Https,
  });
}
