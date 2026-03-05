import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAuth } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';

async function carePlanGoalsHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const container = getContainer(CONTAINERS.CAREPLANS);
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const meta = getRequestMeta(request);

  try {
    if (method === 'GET') {
      const carePlanId = url.searchParams.get('carePlanId');
      if (!carePlanId) {
        return { status: 400, jsonBody: { error: 'carePlanId is required' } };
      }

      const { resources } = await container.items
        .query({
          query: 'SELECT * FROM c WHERE c.carePlanId = @cpId AND c.docType = "goal" AND (NOT IS_DEFINED(c.deleted) OR c.deleted = false)',
          parameters: [{ name: '@cpId', value: carePlanId }],
        })
        .fetchAll();

      return { status: 200, jsonBody: resources };
    }

    if (method === 'POST') {
      let body: Record<string, unknown>;
      try { body = (await request.json()) as Record<string, unknown>; } catch { return { status: 400, jsonBody: { error: 'Invalid JSON' } }; }

      const now = new Date().toISOString();
      const doc = {
        ...body,
        id: (body.id as string) || uuidv4(),
        docType: 'goal',
        createdAt: now,
        updatedAt: now,
        createdBy: caller.email,
        deleted: false,
      };

      const { resource } = await container.items.create(doc);

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.CREATE_CAREPLAN,
        entity: 'carePlanGoals',
        entityId: doc.id,
        memberId: (body.memberId as string) || null,
        newValue: doc,
        ...meta,
      });

      return { status: 201, jsonBody: resource };
    }

    if (method === 'PUT') {
      const id = url.searchParams.get('id');
      if (!id) return { status: 400, jsonBody: { error: 'id is required' } };

      let body: Record<string, unknown>;
      try { body = (await request.json()) as Record<string, unknown>; } catch { return { status: 400, jsonBody: { error: 'Invalid JSON' } }; }

      const { resources: existing } = await container.items
        .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
        .fetchAll();

      if (existing.length === 0) return { status: 404, jsonBody: { error: 'Goal not found' } };

      const prev = existing[0];
      const updated = {
        ...prev,
        ...body,
        id,
        memberId: prev.memberId,
        docType: 'goal',
        updatedAt: new Date().toISOString(),
        updatedBy: caller.email,
      };

      const { resource } = await container.item(id, prev.memberId as string).replace(updated);

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.UPDATE_CAREPLAN,
        entity: 'carePlanGoals',
        entityId: id,
        memberId: (prev.memberId as string) || null,
        previousValue: prev,
        newValue: updated,
        ...meta,
      });

      return { status: 200, jsonBody: resource };
    }

    return { status: 405, jsonBody: { error: 'Method not allowed' } };
  } catch (error) {
    _context.log('CarePlanGoals error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('carePlanGoals', {
  methods: ['GET', 'POST', 'PUT'],
  authLevel: 'anonymous',
  route: 'care-plan-goals',
  handler: carePlanGoalsHandler,
});
