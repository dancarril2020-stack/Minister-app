// Partnership: members who minister together, and the families assigned to them.
import { z } from 'zod';
import { text, uniqueIds, type Stored } from './common.js';

export const partnershipSchema = z.strictObject({
  // Member ids. Starts as a pair; a third companion is allowed.
  companions: uniqueIds.min(2).max(3),
  families: uniqueIds.default([]),
  zoneId: text,
  active: z.boolean().default(true),
});

/**
 * Updates must state families and active, so leaving one out cannot silently unassign every family.
 * One companion is enough, because deleting a member can leave the other alone.
 */
export const partnershipUpdateSchema = partnershipSchema.extend({
  companions: uniqueIds.min(1).max(3),
  families: uniqueIds,
  active: z.boolean(),
});

export type Partnership = Stored<z.infer<typeof partnershipSchema>>;
