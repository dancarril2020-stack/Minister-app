// Partnership: members who minister together, and the families assigned to them.
import { z } from 'zod';
import { text, uniqueIds, type Stored } from './common.js';

export const partnershipSchema = z.strictObject({
  // Member ids. Usually a pair; a third companion is allowed.
  companions: uniqueIds.min(2).max(3),
  families: uniqueIds.default([]),
  zoneId: text,
  active: z.boolean().default(true),
});

/** Updates must state these fields, so leaving one out cannot silently unassign every family. */
export const partnershipUpdateSchema = partnershipSchema.extend({ families: uniqueIds, active: z.boolean() });

export type Partnership = Stored<z.infer<typeof partnershipSchema>>;
