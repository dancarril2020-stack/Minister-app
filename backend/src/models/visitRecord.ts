// VisitRecord: one partnership's report on one family for one month.
import { z } from 'zod';
import { longText, recordId, type Stored } from './common.js';

export const visitRecordSchema = z.strictObject({
  partnershipId: recordId,
  familyId: recordId,
  month: z.int().min(1).max(12),
  year: z.int().min(2000).max(2100),
  checklist: z.strictObject({
    scriptureReading: z.boolean(),
    prayer: z.boolean(),
    homeEvening: z.boolean(),
    templeAttendance: z.boolean(),
  }),
  notes: longText.default(''),
  // Null until the family is visited. Arrives as an ISO date string in JSON.
  visitedAt: z.iso.datetime().transform((value) => new Date(value)).nullable().default(null),
});

export type VisitRecord = Stored<z.infer<typeof visitRecordSchema>>;
