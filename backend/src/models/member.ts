// Member: a ministrant who is paired into partnerships and has no login.
import { z } from 'zod';
import { phone, photoName, text, type Stored } from './common.js';

export const memberSchema = z.strictObject({
  name: text,
  phone: phone.optional(),
  zoneId: text.optional(),
  photoName: photoName.optional(),
});

export type Member = Stored<z.infer<typeof memberSchema>>;
