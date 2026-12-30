// Stands in for the backend in screen tests: answers each request and records what was sent.
import { vi } from 'vitest';
import type { Family, Partnership } from '../services/apiClient';

const saved = { createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' };

export const family = (id: string, familyName: string, extra: Partial<Family> = {}): Family => ({
  ...saved,
  id,
  familyName,
  membersCount: 4,
  address: 'Calle 1',
  zoneId: 'centro',
  notes: '',
  partnershipId: null,
  status: 'unassigned',
  ...extra,
});

export const partnership = (id: string, names: string[], extra: Partial<Partnership> = {}): Partnership => ({
  ...saved,
  id,
  companions: names.map((name) => ({ id: `${id}-${name}`, name })),
  families: [],
  zoneId: 'centro',
  active: true,
  progress: 0,
  ...extra,
});

type Answer = { status?: number; body?: unknown };

/** Routes look like 'GET families'. A function lets a test change its answer between calls. */
export function fakeApi(routes: Record<string, unknown | (() => Answer)>) {
  const sent: { route: string; data: unknown }[] = [];
  vi.stubGlobal('fetch', async (url: string, { method, body }: { method: string; body?: BodyInit }) => {
    const route = `${method} ${url.replace('/api/', '').split('?')[0]}`;
    sent.push({ route, data: typeof body === 'string' ? JSON.parse(body) : body });
    if (!(route in routes)) throw new Error(`Unexpected request: ${route}`);
    const answer = routes[route];
    const { status = 200, body: json } = typeof answer === 'function' ? (answer as () => Answer)() : { body: answer };
    return new Response(status === 204 ? null : JSON.stringify(json), { status });
  });
  /** What was sent to change data, leaving out the reads. */
  const changes = () => sent.filter(({ route }) => !route.startsWith('GET'));
  return { sent, changes };
}
