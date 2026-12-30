// Shared Cosmos DB (MongoDB API) connection for all functions.
import { MongoClient, type Db } from 'mongodb';
import { getDatabaseConfig } from './config.js';

// Reused across invocations: a client per request would exhaust Cosmos DB connections.
let connection: Promise<MongoClient> | undefined;

/** Rules that only the database can enforce when two requests arrive at once. */
async function createIndexes(database: Db): Promise<void> {
  await database.collection('users').createIndex({ email: 1 }, { unique: true });
  await database
    .collection('visits')
    .createIndex({ partnershipId: 1, familyId: 1, year: 1, month: 1 }, { unique: true });
}

async function connect(connectionString: string, databaseName: string): Promise<MongoClient> {
  const client = new MongoClient(connectionString, {
    maxPoolSize: 10,
    // Drop idle connections before Azure does, so requests never pick up a dead one.
    maxIdleTimeMS: 120_000,
    // Fail fast instead of holding a request for the default 30 seconds.
    serverSelectionTimeoutMS: 5_000,
    // Cosmos DB does not support retryable writes.
    retryWrites: false,
  });
  try {
    await client.connect();
    // Does nothing when the indexes already exist.
    await createIndexes(client.db(databaseName));
    return client;
  } catch (error) {
    await client.close();
    throw error;
  }
}

/** Returns the application database, connecting on first use. */
export async function getDatabase(): Promise<Db> {
  const { connectionString, databaseName } = getDatabaseConfig();
  // Cache the promise, not the client, so concurrent first requests share one connection.
  connection ??= connect(connectionString, databaseName).catch((error: unknown) => {
    // Forget the failure so the next request can retry.
    connection = undefined;
    throw error;
  });
  return (await connection).db(databaseName);
}
