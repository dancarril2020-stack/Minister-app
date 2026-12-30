// Tests for the data endpoints against a real MongoDB, because mocks would hide query mistakes.
// Needs the local database: docker compose up -d
import { app, HttpRequest, type HttpHandler, type InvocationContext } from '@azure/functions';
import { MongoClient } from 'mongodb';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { deletePhoto } from '../services/photoStorage.js';

vi.mock('@azure/functions', async (importOriginal) => {
  const azure = await importOriginal<typeof import('@azure/functions')>();
  vi.spyOn(azure.app, 'http').mockReturnValue();
  return azure;
});
vi.mock('../services/photoStorage.js', () => ({
  createPhotoUrl: vi.fn(async (name: string) => `https://storage.test/${name}`),
  deletePhoto: vi.fn(),
}));

const URL = process.env.TEST_MONGO_URL ?? 'mongodb://127.0.0.1:27017';
// A new name each run, so tests can never touch development data.
const DATABASE = `test-${process.pid}-${Date.now()}`;
const client = new MongoClient(URL, { serverSelectionTimeoutMS: 3_000 });
const context = { error: vi.fn(), warn: vi.fn() } as unknown as InvocationContext;

const endpoints = new Map<string, HttpHandler>();

/** Calls an endpoint, such as call('PUT', 'members/123', data), and reads the answer as a client would. */
async function call(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) {
  const [resource, id] = path.split('?')[0].split('/');
  const request = new HttpRequest({
    method,
    url: `http://localhost/api/${path}`,
    query: Object.fromEntries(new URLSearchParams(path.split('?')[1])),
    params: id ? { id } : {},
    body: body === undefined ? undefined : { string: typeof body === 'string' ? body : JSON.stringify(body) },
  });
  const response = (await endpoints.get(`${method} ${resource}${id ? '/{id}' : ''}`)!(request, context)) as {
    status?: number;
    jsonBody?: unknown;
  };
  const json = response.jsonBody === undefined ? undefined : JSON.parse(JSON.stringify(response.jsonBody));
  return { status: response.status ?? 200, body: json };
}

const december = 'month=12&year=2026';
const checklist = { scriptureReading: true, prayer: true, homeEvening: false, templeAttendance: false };
const missingId = 'f'.repeat(24);

const addMember = async (name: string) => (await call('POST', 'members', { name })).body.id as string;
const addFamily = async (familyName: string, extra = {}) =>
  (await call('POST', 'families', { familyName, membersCount: 4, address: 'Calle 1', zoneId: 'centro', ...extra })).body
    .id as string;
const addPartnership = async (families: string[] = [], extra = {}) => {
  const companions = [await addMember('Lucía'), await addMember('Andrea')];
  const data = { companions, families, zoneId: 'centro', active: true, ...extra };
  return { id: (await call('POST', `partnerships?${december}`, data)).body.id as string, data };
};
const visit = (partnershipId: string, familyId: string, extra = {}) =>
  call('POST', 'visits', { partnershipId, familyId, month: 12, year: 2026, checklist, ...extra });

beforeAll(async () => {
  vi.stubEnv('COSMOS_CONNECTION_STRING', URL);
  vi.stubEnv('COSMOS_DATABASE_NAME', DATABASE);
  // Importing a module registers its endpoints.
  await Promise.all([
    import('./users.js'),
    import('./members.js'),
    import('./families.js'),
    import('./partnerships.js'),
    import('./visits.js'),
  ]);
  for (const [, options] of vi.mocked(app.http).mock.calls) {
    endpoints.set(`${options.methods![0]} ${options.route}`, options.handler);
  }
  await client.connect();
  // Loading the libraries can take longer than the default 10 seconds on a busy machine.
}, 30_000);

// Empties the collections instead of dropping them, which would also remove the unique indexes.
beforeEach(async () => {
  vi.clearAllMocks();
  const collections = await client.db(DATABASE).collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await client.db(DATABASE).dropDatabase();
  await client.close();
});

describe('all records', () => {
  it('are created, listed A-Z, updated and deleted', async () => {
    await addMember('Zoe');
    const id = await addMember('Álvaro');
    await addMember('Beto');
    expect((await call('GET', 'members')).body.map(({ name }: { name: string }) => name)).toEqual(['Álvaro', 'Beto', 'Zoe']);

    const updated = await call('PUT', `members/${id}`, { name: 'Álvaro Ruiz' });
    expect(updated).toMatchObject({ status: 200, body: { id, name: 'Álvaro Ruiz' } });
    expect((await call('DELETE', `members/${id}`)).status).toBe(204);
    expect((await call('GET', 'members')).body).toHaveLength(2);
  });

  it('clear the optional fields left out of an update, but keep the creation date', async () => {
    const created = (await call('POST', 'members', { name: 'Ana', phone: '55 1234 5678', photoName: 'a.jpg' })).body;
    expect(created.photoUrl).toBe('https://storage.test/a.jpg');
    const { body } = await call('PUT', `members/${created.id}`, { name: 'Ana' });
    expect(body).toEqual({
      id: created.id,
      name: 'Ana',
      partnershipId: null,
      createdAt: created.createdAt,
      updatedAt: expect.any(String),
    });
  });

  it.each([
    ['a missing record', missingId],
    ['a malformed id', 'p1'],
  ])('answer 404 for %s', async (_case, id) => {
    expect((await call('PUT', `members/${id}`, { name: 'Ana' })).status).toBe(404);
    expect((await call('DELETE', `families/${id}`)).status).toBe(404);
  });

  it('name the invalid fields', async () => {
    expect(await call('POST', 'families', { familyName: 'Pérez', membersCount: 0, address: 'x', zoneId: 'sur' })).toEqual({
      status: 400,
      body: { error: 'Invalid data', fields: [{ field: 'membersCount', message: expect.any(String) }] },
    });
    expect((await call('POST', 'families', 'not json')).status).toBe(400);
  });
});

describe('users', () => {
  const ana = { name: 'Ana', email: 'ana@example.com' };

  it('cannot share an email, even with different capitals', async () => {
    expect((await call('POST', 'users', ana)).status).toBe(201);
    expect((await call('POST', 'users', { ...ana, email: 'ANA@example.com' })).status).toBe(409);
  });

  it('are always managers, and nobody can set a role', async () => {
    const { body } = await call('POST', 'users', ana);
    expect(body.role).toBe('manager');
    expect((await call('POST', 'users', { ...ana, email: 'eva@example.com', role: 'admin' })).status).toBe(400);
    expect((await call('PUT', `users/${body.id}`, { ...ana, role: 'admin' })).status).toBe(400);
    expect((await call('PUT', `users/${body.id}`, { ...ana, name: 'Ana María' })).body).toMatchObject({
      name: 'Ana María',
      role: 'manager',
    });
    expect((await call('GET', 'users')).body).toHaveLength(1);
    expect((await call('DELETE', `users/${body.id}`)).status).toBe(204);
  });
});

describe('partnerships', () => {
  it('include the names of their companions and families, and mark them as assigned', async () => {
    const familyId = await addFamily('Pérez');
    await addFamily('Soto');
    const { id } = await addPartnership([familyId]);

    const { body } = await call('GET', `partnerships?${december}`);
    expect(body).toMatchObject([
      { id, progress: 0, companions: [{ name: 'Lucía' }, { name: 'Andrea' }], families: [{ familyName: 'Pérez', visit: null }] },
    ]);
    expect((await call('GET', 'families')).body).toMatchObject([
      { familyName: 'Pérez', status: 'assigned', partnershipId: id },
      { familyName: 'Soto', status: 'unassigned', partnershipId: null },
    ]);
    expect((await call('GET', 'members')).body).toMatchObject([{ partnershipId: id }, { partnershipId: id }]);
  });

  it('take a family from its previous partnership', async () => {
    const familyId = await addFamily('Pérez');
    const otherId = await addFamily('Soto');
    const first = await addPartnership([familyId, otherId]);
    const second = await addPartnership([familyId]);
    const { body } = await call('GET', `partnerships?${december}`);
    const familiesOf = (id: string) =>
      body.find((item: { id: string }) => item.id === id).families.map((family: { id: string }) => family.id);
    expect(familiesOf(first.id)).toEqual([otherId]);
    expect(familiesOf(second.id)).toEqual([familyId]);
  });

  it('release their families when deactivated', async () => {
    const { id, data } = await addPartnership([await addFamily('Pérez')]);
    await call('PUT', `partnerships/${id}?${december}`, { ...data, active: false });
    expect((await call('GET', 'families')).body[0].status).toBe('unassigned');
  });

  it('reject unknown people, incomplete updates and requests without a month', async () => {
    const { id, data } = await addPartnership();
    const { families: _families, ...incomplete } = data;
    expect((await call('PUT', `partnerships/${id}?${december}`, { ...data, families: [missingId] })).status).toBe(400);
    expect((await call('PUT', `partnerships/${id}?${december}`, { ...data, companions: [missingId, data.companions[0]] })).status).toBe(400);
    expect((await call('PUT', `partnerships/${id}?${december}`, incomplete)).status).toBe(400);
    expect((await call('GET', 'partnerships')).status).toBe(400);
  });
});

describe('visits', () => {
  it('update the report of the month instead of adding another', async () => {
    const familyId = await addFamily('Pérez');
    const { id } = await addPartnership([familyId, await addFamily('Soto')]);
    await visit(id, familyId);
    const { status, body } = await visit(id, familyId, { notes: 'All well', visitedAt: '2026-12-20T18:00:00Z' });
    expect(status).toBe(200);
    expect(body).toMatchObject({ id, progress: 50 });
    expect(body.families.find((family: { id: string }) => family.id === familyId).visit).toMatchObject({
      notes: 'All well',
      visitedAt: '2026-12-20T18:00:00.000Z',
      checklist,
    });
    expect((await call('GET', 'visits')).body).toHaveLength(1);
  });

  it('are kept apart by month and listed newest first', async () => {
    const familyId = await addFamily('Pérez');
    const { id } = await addPartnership([familyId]);
    await visit(id, familyId, { visitedAt: '2026-12-20T18:00:00Z' });
    await visit(id, familyId, { month: 1, year: 2027 });
    const months = (await call('GET', `visits?familyId=${familyId}`)).body.map((item: { month: number }) => item.month);
    expect(months).toEqual([1, 12]);
    expect((await call('GET', 'visits?month=12')).body).toHaveLength(1);
    expect((await call('GET', 'partnerships?month=1&year=2027')).body[0].progress).toBe(0);
  });

  it('are only accepted for assigned families', async () => {
    const { id } = await addPartnership();
    expect((await visit(id, await addFamily('Pérez'))).status).toBe(409);
    expect((await visit(missingId, missingId)).status).toBe(404);
  });
});

describe('deleting', () => {
  it('a family erases its assignment and photo, but keeps its visits under its name', async () => {
    const familyId = await addFamily('Pérez', { photoName: 'perez.jpg' });
    const { id } = await addPartnership([familyId]);
    await visit(id, familyId, { notes: 'All well', visitedAt: '2026-12-20T18:00:00Z' });
    // The family must go even when storage is down.
    vi.mocked(deletePhoto).mockRejectedValueOnce(new Error('offline'));
    expect((await call('DELETE', `families/${familyId}`)).status).toBe(204);
    expect(deletePhoto).toHaveBeenCalledWith('perez.jpg');
    expect((await call('GET', 'families')).body).toEqual([]);
    expect((await call('GET', 'visits')).body).toMatchObject([
      { familyId, familyName: 'Pérez', notes: 'All well', visitedAt: '2026-12-20T18:00:00.000Z', checklist },
    ]);
    expect((await call('GET', `partnerships?${december}`)).body[0].families).toEqual([]);
  });

  it('a member leaves the companion alone, who can still receive families and report visits', async () => {
    const familyId = await addFamily('Pérez');
    const { id, data } = await addPartnership([familyId]);
    const [memberId, companionId] = data.companions;
    expect((await call('DELETE', `members/${memberId}`)).status).toBe(204);
    expect((await call('GET', `partnerships?${december}`)).body).toMatchObject([
      { id, active: true, companions: [{ name: 'Andrea' }], families: [{ id: familyId }] },
    ]);
    const families = [familyId, await addFamily('Soto')];
    const update = { ...data, companions: [companionId], families };
    expect((await call('PUT', `partnerships/${id}?${december}`, update)).status).toBe(200);
    expect((await visit(id, familyId)).status).toBe(200);
  });

  it('the last member makes the partnership inactive, but keeps its visits', async () => {
    const familyId = await addFamily('Pérez');
    const { id, data } = await addPartnership([familyId]);
    const other = await addPartnership();
    await visit(id, familyId);
    for (const memberId of data.companions) await call('DELETE', `members/${memberId}`);
    const { body } = await call('GET', `partnerships?${december}`);
    const isActive = (partnershipId: string) =>
      body.find((item: { id: string }) => item.id === partnershipId).active;
    expect(isActive(id)).toBe(false);
    expect(isActive(other.id)).toBe(true);
    expect((await call('GET', 'families')).body[0].status).toBe('unassigned');
    expect((await call('GET', 'visits')).body).toHaveLength(1);
  });
});
