import { type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { getContainer } from './cosmosClient';
import { requireAuth, type AuthUser } from './auth';
import { writeAuditLog, getRequestMeta, type AuditAction } from './auditLogger';

/* ═══════════════════════════════════════════════════════════════
   CRUD HELPER — Shared handler factory for entity CRUD operations
   ═══════════════════════════════════════════════════════════════ */

export interface CrudConfig {
  containerName: string;
  /** The partition key field name (e.g., 'memberId', 'email') */
  partitionKeyField: string;
  /** The query param name for listing (e.g., 'memberId') */
  listFilterField: string;
  /** Audit action codes */
  actions: {
    create: AuditAction;
    update: AuditAction;
    delete: AuditAction;
  };
}

/**
 * Creates a standard CRUD handler for an entity container.
 *
 * Supports:
 * - GET ?{listFilterField}=xxx → list records
 * - GET ?id=xxx → single record by id
 * - POST → create new record
 * - PUT ?id=xxx → update existing record
 * - DELETE ?id=xxx → soft delete (set deleted: true)
 */
export function createCrudHandler(config: CrudConfig) {
  return async function handler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
    let caller: AuthUser;
    try {
      caller = requireAuth(request);
    } catch {
      return { status: 401, jsonBody: { error: 'Unauthorized' } };
    }

    const container = getContainer(config.containerName);
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const meta = getRequestMeta(request);

    try {
      // ── GET ──
      if (method === 'GET') {
        const id = url.searchParams.get('id');

        if (id) {
          // Get single record by id — cross-partition query
          const { resources } = await container.items
            .query({
              query: 'SELECT * FROM c WHERE c.id = @id AND (NOT IS_DEFINED(c.deleted) OR c.deleted = false)',
              parameters: [{ name: '@id', value: id }],
            })
            .fetchAll();

          if (resources.length === 0) {
            return { status: 404, jsonBody: { error: 'Record not found' } };
          }
          return { status: 200, jsonBody: resources[0] };
        }

        // List records by filter field
        const filterValue = url.searchParams.get(config.listFilterField);
        let query: string;
        let parameters: { name: string; value: string }[] = [];

        if (filterValue) {
          query = `SELECT * FROM c WHERE c.${config.listFilterField} = @filterValue AND (NOT IS_DEFINED(c.deleted) OR c.deleted = false) ORDER BY c.createdAt DESC`;
          parameters = [{ name: '@filterValue', value: filterValue }];
        } else {
          query = 'SELECT * FROM c WHERE (NOT IS_DEFINED(c.deleted) OR c.deleted = false) ORDER BY c.createdAt DESC';
        }

        const { resources } = await container.items.query({ query, parameters }).fetchAll();
        return { status: 200, jsonBody: resources };
      }

      // ── POST ──
      if (method === 'POST') {
        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return { status: 400, jsonBody: { error: 'Invalid JSON' } };
        }

        const now = new Date().toISOString();
        const doc = {
          ...body,
          id: (body.id as string) || uuidv4(),
          createdAt: now,
          updatedAt: now,
          createdBy: caller.email,
          updatedBy: caller.email,
          deleted: false,
        };

        const { resource } = await container.items.create(doc);

        writeAuditLog({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: config.actions.create,
          entity: config.containerName,
          entityId: doc.id,
          memberId: (body[config.listFilterField] as string) || null,
          newValue: doc,
          ...meta,
        });

        return { status: 201, jsonBody: resource };
      }

      // ── PUT ──
      if (method === 'PUT') {
        const id = url.searchParams.get('id');
        if (!id) {
          return { status: 400, jsonBody: { error: 'id query parameter is required' } };
        }

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return { status: 400, jsonBody: { error: 'Invalid JSON' } };
        }

        // Find existing record
        const { resources: existing } = await container.items
          .query({
            query: 'SELECT * FROM c WHERE c.id = @id',
            parameters: [{ name: '@id', value: id }],
          })
          .fetchAll();

        if (existing.length === 0) {
          return { status: 404, jsonBody: { error: 'Record not found' } };
        }

        const prev = existing[0];
        const partitionValue = prev[config.partitionKeyField] as string;
        const updated = {
          ...prev,
          ...body,
          id, // Ensure id is not overwritten
          [config.partitionKeyField]: partitionValue, // Ensure partition key is not changed
          updatedAt: new Date().toISOString(),
          updatedBy: caller.email,
        };

        const { resource } = await container.item(id, partitionValue).replace(updated);

        writeAuditLog({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: config.actions.update,
          entity: config.containerName,
          entityId: id,
          memberId: partitionValue || null,
          previousValue: prev,
          newValue: updated,
          ...meta,
        });

        return { status: 200, jsonBody: resource };
      }

      // ── DELETE (soft) ──
      if (method === 'DELETE') {
        const id = url.searchParams.get('id');
        if (!id) {
          return { status: 400, jsonBody: { error: 'id query parameter is required' } };
        }

        // Find existing record
        const { resources: existing } = await container.items
          .query({
            query: 'SELECT * FROM c WHERE c.id = @id',
            parameters: [{ name: '@id', value: id }],
          })
          .fetchAll();

        if (existing.length === 0) {
          return { status: 404, jsonBody: { error: 'Record not found' } };
        }

        const prev = existing[0];
        const partitionValue = prev[config.partitionKeyField] as string;
        const deleted = {
          ...prev,
          deleted: true,
          deletedAt: new Date().toISOString(),
          deletedBy: caller.email,
        };

        await container.item(id, partitionValue).replace(deleted);

        writeAuditLog({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: config.actions.delete,
          entity: config.containerName,
          entityId: id,
          memberId: partitionValue || null,
          previousValue: prev,
          ...meta,
        });

        return { status: 200, jsonBody: { success: true } };
      }

      return { status: 405, jsonBody: { error: 'Method not allowed' } };
    } catch (error) {
      _context.log(`${config.containerName} CRUD error:`, error);
      return { status: 500, jsonBody: { error: 'Internal server error' } };
    }
  };
}
