// /api/members: the ministrants who are paired into partnerships.
import { memberSchema, type Member } from '../models/member.js';
import { findAssignments } from '../services/partnerships.js';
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
import { ApiError, readBody, readId, route } from '../utils/api.js';

/** Adds the partnership each member currently belongs to. */
async function present(members: Member[]) {
  const assignments = await findAssignments('companions');
  return Promise.all(
    members.map(async (member) => {
      const record = await presentRecord(member);
      return { ...record, partnershipId: assignments.get(record.id) ?? null };
    }),
  );
}

route('GET', 'members', async () => ({
  jsonBody: await present(sortByText(await findRecords('members'), ({ name }) => name)),
}));

route('POST', 'members', async (request) => {
  const [member] = await present([await createRecord('members', await readBody(request, memberSchema))]);
  return { status: 201, jsonBody: member };
});

route('PUT', 'members/{id}', async (request) => {
  const id = readId(request);
  const [member] = await present([await updateRecord('members', id, memberSchema, await readBody(request, memberSchema))]);
  return { jsonBody: member };
});

route('DELETE', 'members/{id}', async (request, context) => {
  const id = readId(request);
  const { photoName } = await getRecord('members', id);
  // Removing one companion would leave the other alone, so the pair must be changed first.
  if ((await findAssignments('companions')).has(id)) {
    throw new ApiError(409, 'This member belongs to an active partnership');
  }
  await deleteRecord('members', id);
  // The record is already gone, so a storage failure should not make the request look failed.
  if (photoName) await deletePhoto(photoName).catch((error) => context.warn('Photo was not deleted', photoName, error));
  return { status: 204 };
});
