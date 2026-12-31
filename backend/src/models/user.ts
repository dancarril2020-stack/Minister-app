// User: one of the managers who can log in. Ministrants are Members instead.
import { z } from 'zod';
import { phone, photoName, text, type Stored } from './common.js';

/**
 * What the users endpoints accept. The role is left out on purpose: nothing can check yet who is
 * asking, so anyone able to edit a user could become an admin. Epic 3 adds an admin-only way.
 */
export const userSchema = z.strictObject({
  name: text,
  // Lowercased so the same address cannot be registered twice.
  email: z.string().trim().toLowerCase().pipe(z.email()),
  phone: phone.optional(),
  photoName: photoName.optional(),
});

export type User = Stored<z.infer<typeof userSchema> & { role: 'admin' | 'manager' }>;
