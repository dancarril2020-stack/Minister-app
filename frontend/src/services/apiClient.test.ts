// Tests for how the API client reports results and failures.
import { afterEach, expect, it, vi } from 'vitest';
import { api } from './apiClient';

afterEach(() => vi.unstubAllGlobals());

const answerWith = (response: Response) => {
  const fetch = vi.fn(async () => response);
  vi.stubGlobal('fetch', fetch);
  return fetch;
};

it('sends the month with partnership requests', async () => {
  const fetch = answerWith(Response.json([]));
  await expect(api.listPartnerships({ month: 12, year: 2026 })).resolves.toEqual([]);
  expect(fetch).toHaveBeenCalledWith('/api/partnerships?month=12&year=2026', expect.objectContaining({ method: 'GET' }));
});

it('names the fields that the API rejected', async () => {
  answerWith(Response.json({ error: 'Invalid data', fields: [{ field: 'name', message: 'x' }] }, { status: 400 }));
  await expect(api.createMember({ name: '' })).rejects.toMatchObject({ status: 400, fields: ['name'] });
});

it.each([
  ['an error page', new Response('<html>', { status: 502 }), 502],
  ['a page instead of data', new Response('<html>', { status: 200 }), 200],
])('fails on %s', async (_case, response, status) => {
  answerWith(response);
  await expect(api.listFamilies()).rejects.toMatchObject({ name: 'Error', status });
});

it('fails when the server cannot be reached', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  await expect(api.listFamilies()).rejects.toMatchObject({ status: 0 });
});

it('accepts empty answers and leaves the content type of photos to the browser', async () => {
  answerWith(new Response(null, { status: 204 }));
  await expect(api.deleteFamily('f1')).resolves.toBeUndefined();
  const fetch = answerWith(Response.json({ photoName: 'a.jpg', photoUrl: 'x' }));
  await api.uploadPhoto(new File(['x'], 'a.jpg'));
  expect(fetch).toHaveBeenCalledWith('/api/upload', { method: 'POST', headers: undefined, body: expect.any(FormData) });
});
