// Building blocks shared by all data models.
import type { ObjectId } from 'mongodb';
import { z } from 'zod';

/** Required single-line text: trimmed, never empty. */
export const text = z.string().trim().min(1).max(200);

/** Free-form notes; may be empty. */
export const longText = z.string().trim().max(5_000);

/** Reference to another record. Lowercased so ids can be compared as plain text. */
export const recordId = z.string().toLowerCase().regex(/^[0-9a-f]{24}$/, 'Invalid id');

/** The month a visit report belongs to. */
export const month = z.int().min(1).max(12);
export const year = z.int().min(2000).max(2100);

/** Digits with common separators, such as "+52 55 1234 5678". */
export const phone = z.string().trim().regex(/^\+?[\d\s().-]{7,20}$/, 'Invalid phone number');

/** Blob name, not a link or path, so a record can never point outside the photo container. */
export const photoName = z.string().regex(/^[\w-]+\.(jpg|png|webp)$/, 'Invalid photo name');

/** List of references without repeats. */
export const uniqueIds = z
  .array(recordId)
  .refine((ids) => new Set(ids).size === ids.length, 'Ids must not repeat');

/** Adds the fields that the API sets itself to a validated model. */
export type Stored<T> = T & { _id: ObjectId; createdAt: Date; updatedAt: Date };
