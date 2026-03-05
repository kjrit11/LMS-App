import { CosmosClient, type Container, type Database } from '@azure/cosmos';

/* ═══════════════════════════════════════════════════════════════
   COSMOS DB CLIENT — Singleton client for Azure Cosmos DB NoSQL
   ═══════════════════════════════════════════════════════════════ */

const DATABASE_NAME = 'careIntelligenceDB';

let client: CosmosClient | null = null;
let database: Database | null = null;

function getClient(): CosmosClient {
  if (!client) {
    const connectionString = process.env.COSMOS_CONNECTION_STRING;
    if (!connectionString) {
      throw new Error('COSMOS_CONNECTION_STRING environment variable is not set');
    }
    client = new CosmosClient(connectionString);
  }
  return client;
}

export function getDatabase(): Database {
  if (!database) {
    database = getClient().database(DATABASE_NAME);
  }
  return database;
}

export function getContainer(containerName: string): Container {
  return getDatabase().container(containerName);
}

/** Container name constants */
export const CONTAINERS = {
  USERS: 'users',
  PATIENTS: 'patients',
  ASSESSMENTS: 'assessments',
  CAREPLANS: 'careplans',
  CAREGAPS: 'caregaps',
  NOTES: 'notes',
  OUTREACH: 'outreach',
  REFERRALS: 'referrals',
  AUDITLOG: 'auditlog',
  APPCONFIG: 'appconfig',
} as const;

/** Partition key definitions for each container */
export const PARTITION_KEYS = {
  [CONTAINERS.USERS]: '/email',
  [CONTAINERS.PATIENTS]: '/memberId',
  [CONTAINERS.ASSESSMENTS]: '/memberId',
  [CONTAINERS.CAREPLANS]: '/memberId',
  [CONTAINERS.CAREGAPS]: '/memberId',
  [CONTAINERS.NOTES]: '/memberId',
  [CONTAINERS.OUTREACH]: '/memberId',
  [CONTAINERS.REFERRALS]: '/memberId',
  [CONTAINERS.AUDITLOG]: '/performedBy',
  [CONTAINERS.APPCONFIG]: '/configType',
} as const;
