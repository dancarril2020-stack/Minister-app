// GET /api/health: reports whether the API can reach its database.
import { app, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getDatabase } from '../services/database.js';

export async function health(_request: unknown, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const database = await getDatabase();
    await database.command({ ping: 1 });
    return { jsonBody: { status: 'ok' } };
  } catch (error) {
    // Log the cause but keep it out of the response: this endpoint is public.
    context.error('Health check failed', error);
    return { status: 503, jsonBody: { status: 'unavailable' } };
  }
}

app.http('health', { methods: ['GET'], authLevel: 'anonymous', handler: health });
