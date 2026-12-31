// VisitRecord: one partnership's report on one family for one month.
import { z } from 'zod';
import { longText, month, recordId, year, type Stored } from './common.js';

export const visitRecordSchema = z.strictObject({
  partnershipId: recordId,
  familyId: recordId,
  month,
  year,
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

/** The API adds the family's name when the family is deleted, so its reports can still be recognized. */
export type VisitRecord = Stored<z.infer<typeof visitRecordSchema>> & { familyName?: string };
