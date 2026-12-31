// Database operations shared by every kind of record.
import { ObjectId, type Document, type Filter } from 'mongodb';
import type { z } from 'zod';
import type { Stored } from '../models/common.js';
import type { Family } from '../models/family.js';
import type { Member } from '../models/member.js';
import type { Partnership } from '../models/partnership.js';
import type { User } from '../models/user.js';
import type { VisitRecord } from '../models/visitRecord.js';
import { notFound } from '../utils/api.js';
import { getDatabase } from './database.js';
import { createPhotoUrl } from './photoStorage.js';

/** Collection names and what each one holds. */
interface Models {
  users: User;
  members: Member;
  families: Family;
  partnerships: Partnership;
  visits: VisitRecord;
}
type Name = keyof Models;
type Fields<N extends Name> = Omit<Models[N], keyof Stored<unknown>>;

export const getCollection = async <N extends Name>(name: N) => (await getDatabase()).collection<Models[N]>(name);
/** The same collection without its type, which TypeScript cannot follow through the generic helpers. */
const getAnyCollection = async (name: Name) => (await getDatabase()).collection(name);

/** Lists records in no particular order: Cosmos DB cannot sort by fields without an index. */
export async function findRecords<N extends Name>(name: N, filter: Filter<Document> = {}): Promise<Models[N][]> {
  return (await getAnyCollection(name)).find<Models[N]>(filter).toArray();
}

export const findByIds = <N extends Name>(name: N, ids: string[]) =>
  findRecords(name, { _id: { $in: [...new Set(ids)].map((id) => new ObjectId(id)) } });

export async function getRecord<N extends Name>(name: N, id: string): Promise<Models[N]> {
  const [record] = await findByIds(name, [id]);
  if (!record) throw notFound();
  return record;
}

export async function createRecord<N extends Name>(name: N, data: Fields<N>): Promise<Models[N]> {
  const now = new Date();
  const record = { ...data, _id: new ObjectId(), createdAt: now, updatedAt: now };
  await (await getAnyCollection(name)).insertOne(record);
  return record as unknown as Models[N];
}

/** Replaces the fields that the schema covers. Optional fields left out of the data are cleared. */
export async function updateRecord<N extends Name>(
  name: N,
  id: string,
  schema: z.ZodObject,
  data: Partial<Fields<N>>,
): Promise<Models[N]> {
  const cleared = Object.keys(schema.shape).filter((field) => !(field in data));
  const record = await (await getAnyCollection(name)).findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: { ...data, updatedAt: new Date() },
      // MongoDB rejects an empty $unset.
      ...(cleared.length > 0 && { $unset: Object.fromEntries(cleared.map((field) => [field, ''])) }),
    },
    { returnDocument: 'after' },
  );
  if (!record) throw notFound();
  return record as unknown as Models[N];
}

export async function deleteRecord(name: Name, id: string): Promise<void> {
  const { deletedCount } = await (await getAnyCollection(name)).deleteOne({ _id: new ObjectId(id) });
  if (deletedCount === 0) throw notFound();
}

/** Prepares a record for a response: a plain id, plus a temporary link when it has a photo. */
export async function presentRecord<T extends Stored<object> & { photoName?: string }>({ _id, ...fields }: T) {
  return {
    id: _id.toHexString(),
    ...fields,
    ...(fields.photoName && { photoUrl: await createPhotoUrl(fields.photoName) }),
  };
}

const spanish = new Intl.Collator('es', { sensitivity: 'base' });

/** Sorts A-Z by Spanish rules, so "Álvarez" comes before "Benítez". */
export const sortByText = <T>(records: T[], getText: (record: T) => string): T[] =>
  records.toSorted((a, b) => spanish.compare(getText(a), getText(b)));
