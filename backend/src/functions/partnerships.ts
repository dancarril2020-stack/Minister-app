// /api/partnerships: ministrants who serve together, their families, and the visits of one month.
import { z } from 'zod';
import { month, year } from '../models/common.js';
import { partnershipSchema, partnershipUpdateSchema } from '../models/partnership.js';
import { checkReferences, presentPartnerships, releaseFromOthers } from '../services/partnerships.js';
import { createRecord, findRecords, updateRecord } from '../services/records.js';
import { readBody, readId, readQuery, route } from '../utils/api.js';

// The caller states the month, because the server's clock (UTC) can already be in another month.
const periodSchema = z.object({
  month: z.coerce.number().pipe(month),
  year: z.coerce.number().pipe(year),
});

route('GET', 'partnerships', async (request) => {
  const period = readQuery(request, periodSchema);
  return { jsonBody: await presentPartnerships(await findRecords('partnerships'), period) };
});

route('POST', 'partnerships', async (request) => {
  const period = readQuery(request, periodSchema);
  const data = await readBody(request, partnershipSchema);
  await checkReferences(data);
  const partnership = await createRecord('partnerships', data);
  await releaseFromOthers(partnership);
  const [presented] = await presentPartnerships([partnership], period);
  return { status: 201, jsonBody: presented };
});

route('PUT', 'partnerships/{id}', async (request) => {
  const id = readId(request);
  const period = readQuery(request, periodSchema);
  const data = await readBody(request, partnershipUpdateSchema);
  await checkReferences(data);
  const partnership = await updateRecord('partnerships', id, partnershipUpdateSchema, data);
  await releaseFromOthers(partnership);
  const [presented] = await presentPartnerships([partnership], period);
  return { jsonBody: presented };
});
