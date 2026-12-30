// Shared plumbing for the data endpoints: registration, input validation and error responses.
import {
  app,
  type HttpMethod,
  type HttpRequest,
  type HttpResponseInit,
  type InvocationContext,
} from '@azure/functions';
import { MongoServerError } from 'mongodb';
import { z } from 'zod';
import { recordId } from '../models/common.js';

/** An expected failure whose message is safe to show to the caller. */
export class ApiError extends Error {
  readonly status: number;
  readonly fields?: { field: string; message: string }[];

  constructor(status: number, message: string, fields?: ApiError['fields']) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const notFound = () => new ApiError(404, 'Record not found');

type Handler = (request: HttpRequest, context: InvocationContext) => Promise<HttpResponseInit>;

const DUPLICATE_KEY = 11000;

function toResponse(error: unknown, context: InvocationContext): HttpResponseInit {
  if (error instanceof ApiError) {
    return { status: error.status, jsonBody: { error: error.message, fields: error.fields } };
  }
  if (error instanceof MongoServerError && error.code === DUPLICATE_KEY) {
    return { status: 409, jsonBody: { error: 'This record already exists' } };
  }
  // Log the cause but keep it out of the response, which could reveal server details.
  context.error('Request failed', error);
  return { status: 500, jsonBody: { error: 'Something went wrong' } };
}

/**
 * Registers one endpoint, such as route('PUT', 'members/{id}', handler).
 * All data endpoints go through here, so none can be left open by mistake. Until Epic 3 replaces the
 * function key with withAuth, the deployed API cannot be used from the frontend.
 */
export function route(method: HttpMethod, path: string, handler: Handler): void {
  // Azure needs a unique name per function, made of letters, digits and dashes: "PUT-members-id".
  const name = `${method}-${path}`.replace(/\W+/g, '-').replace(/-$/, '');
  app.http(name, {
    methods: [method],
    route: path,
    authLevel: 'function',
    handler: async (request, context) => {
      try {
        return await handler(request, context);
      } catch (error) {
        return toResponse(error, context);
      }
    },
  });
}

function validate<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields = result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message }));
  throw new ApiError(400, 'Invalid data', fields);
}

export async function readBody<S extends z.ZodType>(request: HttpRequest, schema: S): Promise<z.output<S>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, 'Send the data as JSON');
  }
  return validate(schema, body);
}

export const readQuery = <S extends z.ZodType>(request: HttpRequest, schema: S): z.output<S> =>
  validate(schema, Object.fromEntries(request.query));

/** Reads the {id} of the route. A malformed id cannot match any record. */
export function readId(request: HttpRequest): string {
  const result = recordId.safeParse(request.params.id);
  if (!result.success) throw notFound();
  return result.data;
}
