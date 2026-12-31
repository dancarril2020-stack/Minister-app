// /api/visits: monthly reports of partnerships on their families.
import { z } from 'zod';
import { month, recordId, year } from '../models/common.js';
import { visitRecordSchema } from '../models/visitRecord.js';
import { presentPartnerships, saveVisit } from '../services/partnerships.js';
import { findRecords, getRecord, presentRecord } from '../services/records.js';
import { ApiError, readBody, readQuery, route } from '../utils/api.js';

const filterSchema = z.object({
  partnershipId: recordId.optional(),
  familyId: recordId.optional(),
  month: z.coerce.number().pipe(month).optional(),
  year: z.coerce.number().pipe(year).optional(),
});

/** Lists reports, newest month first. */
route('GET', 'visits', async (request) => {
  const visits = await findRecords('visits', readQuery(request, filterSchema));
  visits.sort((a, b) => b.year - a.year || b.month - a.month);
  return { jsonBody: await Promise.all(visits.map(presentRecord)) };
});

/** Saves a report, replacing the one for the same family and month, and returns the partnership. */
route('POST', 'visits', async (request) => {
  const visit = await readBody(request, visitRecordSchema);
  const partnership = await getRecord('partnerships', visit.partnershipId);
  if (!partnership.families.includes(visit.familyId)) {
    throw new ApiError(409, 'This family is not assigned to this partnership');
  }
  await saveVisit(visit);
  const [presented] = await presentPartnerships([partnership], { month: visit.month, year: visit.year });
  return { jsonBody: presented };
});
