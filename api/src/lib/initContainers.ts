import { type CosmosClient } from '@azure/cosmos';
import { CONTAINERS, PARTITION_KEYS } from './cosmosClient';

/* ═══════════════════════════════════════════════════════════════
   CONTAINER INITIALIZATION — Idempotent creation of all containers
   ═══════════════════════════════════════════════════════════════ */

/**
 * Creates the database and all containers if they don't already exist.
 * Safe to call multiple times — operations are idempotent.
 */
export async function initializeDatabase(client: CosmosClient): Promise<string[]> {
  const databaseName = 'careIntelligenceDB';
  const results: string[] = [];

  // Create database if not exists
  const { database } = await client.databases.createIfNotExists({ id: databaseName });
  results.push(`Database: ${database.id}`);

  // Create each container with its partition key
  for (const [containerName, partitionKey] of Object.entries(PARTITION_KEYS)) {
    try {
      const { container } = await database.containers.createIfNotExists({
        id: containerName,
        partitionKey: { paths: [partitionKey] },
      });
      results.push(`Container: ${container.id} (partition: ${partitionKey})`);
    } catch (err) {
      results.push(`Error creating ${containerName}: ${(err as Error).message}`);
    }
  }

  return results;
}

/**
 * Quick check: returns the list of container names defined for this app.
 */
export function getContainerNames(): string[] {
  return Object.values(CONTAINERS);
}
