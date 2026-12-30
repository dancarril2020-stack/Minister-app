// /api/families: the households that receive visits.
import { familySchema, type Family } from '../models/family.js';
import { findAssignments, releaseFamily } from '../services/partnerships.js';
import { deletePhoto } from '../services/photoStorage.js';
import {
  createRecord,
  deleteRecord,
  findRecords,
  getRecord,
  presentRecord,
  sortByText,
  updateRecord,
} from '../services/records.js';
import { readBody, readId, route } from '../utils/api.js';

/** Adds the assignment status, which is worked out from the active partnerships. */
async function present(families: Family[]) {
  const assignments = await findAssignments('families');
  return Promise.all(
    families.map(async (family) => {
      const record = await presentRecord(family);
      const partnershipId = assignments.get(record.id) ?? null;
      return { ...record, partnershipId, status: partnershipId ? 'assigned' : 'unassigned' };
    }),
  );
}

route('GET', 'families', async () => ({
  jsonBody: await present(sortByText(await findRecords('families'), ({ familyName }) => familyName)),
}));

route('POST', 'families', async (request) => {
  const [family] = await present([await createRecord('families', await readBody(request, familySchema))]);
  return { status: 201, jsonBody: family };
});

route('PUT', 'families/{id}', async (request) => {
  const id = readId(request);
  const [family] = await present([await updateRecord('families', id, familySchema, await readBody(request, familySchema))]);
  return { jsonBody: family };
});

route('DELETE', 'families/{id}', async (request, context) => {
  const id = readId(request);
  const family = await getRecord('families', id);
  const { photoName } = family;
  // The record goes last, so a request that fails halfway can simply be repeated.
  await releaseFamily(family);
  await deleteRecord('families', id);
  // The record is already gone, so a storage failure should not make the request look failed.
  if (photoName) await deletePhoto(photoName).catch((error) => context.warn('Photo was not deleted', photoName, error));
  return { status: 204 };
});
