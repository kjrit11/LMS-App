import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAuth } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';

async function versionsHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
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
      const planId = url.searchParams.get('planId');
      if (!planId) return { status: 400, jsonBody: { error: 'planId is required' } };

      const { resources } = await container.items
        .query({
          query: 'SELECT * FROM c WHERE c.carePlanId = @planId AND c.docType = "version" ORDER BY c.createdAt DESC',
          parameters: [{ name: '@planId', value: planId }],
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
        id: uuidv4(),
        docType: 'version',
        createdAt: now,
        createdBy: caller.email,
      };

      const { resource } = await container.items.create(doc);

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.UPDATE_CAREPLAN,
        entity: 'carePlanVersions',
        entityId: doc.id,
        memberId: (body.memberId as string) || null,
        newValue: doc,
        ...meta,
      });

      return { status: 201, jsonBody: resource };
    }

    return { status: 405, jsonBody: { error: 'Method not allowed' } };
  } catch (error) {
    _context.log('Versions error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('versions', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'versions',
  handler: versionsHandler,
});
