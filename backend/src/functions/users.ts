// /api/users: the managers who will log in to the app.
import { userSchema } from '../models/user.js';
import { createRecord, deleteRecord, findRecords, presentRecord, sortByText, updateRecord } from '../services/records.js';
import { readBody, readId, route } from '../utils/api.js';

route('GET', 'users', async () => {
  const users = sortByText(await findRecords('users'), ({ name }) => name);
  return { jsonBody: await Promise.all(users.map(presentRecord)) };
});

route('POST', 'users', async (request) => {
  const user = await createRecord('users', { ...(await readBody(request, userSchema)), role: 'manager' });
  return { status: 201, jsonBody: await presentRecord(user) };
});

route('PUT', 'users/{id}', async (request) => {
  const id = readId(request);
  const user = await updateRecord('users', id, userSchema, await readBody(request, userSchema));
  return { jsonBody: await presentRecord(user) };
});

route('DELETE', 'users/{id}', async (request) => {
  await deleteRecord('users', readId(request));
  return { status: 204 };
});
