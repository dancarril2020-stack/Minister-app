// Tests that cleaned photos carry no metadata, using real images.
import sharp from 'sharp';
import { expect, it } from 'vitest';
import { removePhotoMetadata } from './photoCleaner.js';

const blank = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: 'red' } });

/** A 40x20 photo taken with the phone on its side, holding a camera name and a GPS position. */
const phonePhoto = (format: 'jpeg' | 'png' | 'webp') =>
  blank(40, 20)
    .withMetadata({ orientation: 6 })
    .withExifMerge({ IFD0: { Make: 'PhoneBrand' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '19/1 25/1 0/1' } })
    .toFormat(format)
    .toBuffer();

it.each(['jpeg', 'png', 'webp'] as const)('removes metadata from a %s and keeps it upright', async (format) => {
  const original = await phonePhoto(format);
  // Without this, the test would also pass on a photo that never had metadata.
  expect((await sharp(original).metadata()).exif?.includes('PhoneBrand')).toBe(true);

  const cleaned = await removePhotoMetadata(original);
  const metadata = await sharp(cleaned).metadata();
  expect(metadata).toMatchObject({ format, width: 20, height: 40 });
  expect(metadata.exif).toBeUndefined();
  expect(metadata.xmp).toBeUndefined();
  expect(cleaned.includes('PhoneBrand')).toBe(false);
});

it('drops data hidden after the end of the image', async () => {
  const original = Buffer.concat([await blank(10, 10).jpeg().toBuffer(), Buffer.from('<script>')]);
  expect((await removePhotoMetadata(original)).includes('<script>')).toBe(false);
});

it('rejects a damaged image', async () => {
  await expect(removePhotoMetadata(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).rejects.toThrow();
});

it('rejects a small file that unpacks into a huge image', async () => {
  const huge = await blank(8001, 8000).png().toBuffer();
  await expect(removePhotoMetadata(huge)).rejects.toThrow('pixel limit');
});
