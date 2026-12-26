// User: one of the managers who can log in. Ministrants are Members instead.
import { z } from 'zod';
import { phone, photoName, text, type Stored } from './common.js';

export const userSchema = z.strictObject({
  name: text,
  // Lowercased so the same address cannot be registered twice.
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.enum(['admin', 'manager']),
  phone: phone.optional(),
  photoName: photoName.optional(),
});

export type User = Stored<z.infer<typeof userSchema>>;
