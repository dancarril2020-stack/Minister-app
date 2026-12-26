// Family: a household that receives visits.
// Assignment status is derived from active partnerships, so it is not stored here.
import { z } from 'zod';
import { longText, phone, photoName, text, type Stored } from './common.js';

export const familySchema = z
  .strictObject({
    familyName: text,
    headOfHousehold: text.optional(),
    membersCount: z.int().min(1).max(50),
    phone: phone.optional(),
    address: text,
    zoneId: text,
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    photoName: photoName.optional(),
    notes: longText.default(''),
    urgentReason: text.optional(),
  })
  // Half a coordinate cannot be placed on the map.
  .refine((family) => (family.latitude === undefined) === (family.longitude === undefined), {
    message: 'Latitude and longitude must be provided together',
    path: ['latitude'],
  });

export type Family = Stored<z.infer<typeof familySchema>>;
