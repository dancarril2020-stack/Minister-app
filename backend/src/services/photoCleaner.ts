// Re-encodes uploaded photos so nothing hidden in the original file is ever stored.
import sharp from 'sharp';

// Allows 50 MP phone photos, but stops small files that would unpack into huge images.
const MAX_PIXELS = 64_000_000;

/**
 * Returns the photo in its original format without metadata, which can include the GPS position
 * of a family's home. Throws if the image is damaged or too large.
 */
export function removePhotoMetadata(bytes: Buffer): Promise<Buffer> {
  // sharp drops metadata unless told to keep it. That includes the orientation flag, so apply it first.
  return sharp(bytes, { limitInputPixels: MAX_PIXELS, failOn: 'error' }).autoOrient().toBuffer();
}
