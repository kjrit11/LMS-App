import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAuth } from '../lib/auth';
import { AUDIT_ACTIONS, getRequestMeta, writeAuditLog } from '../lib/auditLogger';

const DOC_TYPE = 'assessment-plan';

interface HandlerDeps {
  requireAuthFn: typeof requireAuth;
  getContainerFn: typeof getContainer;
  writeAuditLogFn: typeof writeAuditLog;
}

export function createAssessmentPlansHandler(
  deps: HandlerDeps = {
    requireAuthFn: requireAuth,
    getContainerFn: getContainer,
    writeAuditLogFn: writeAuditLog,
  },
) {
  return async function assessmentPlansHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    let caller;
    try {
      caller = deps.requireAuthFn(request);
    } catch {
      return { status: 401, jsonBody: { error: 'Unauthorized' } };
    }

    const container = deps.getContainerFn(CONTAINERS.ASSESSMENTS);
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const meta = getRequestMeta(request);

    try {
      if (method === 'GET') {
        const id = url.searchParams.get('id');
        const memberId = url.searchParams.get('memberId');
        const parameters: { name: string; value: string }[] = [{ name: '@docType', value: DOC_TYPE }];
        let query = 'SELECT * FROM c WHERE c.docType = @docType AND (NOT IS_DEFINED(c.deleted) OR c.deleted = false)';

        if (id) {
          query += ' AND c.id = @id';
          parameters.push({ name: '@id', value: id });
        }
        if (memberId) {
          query += ' AND c.memberId = @memberId';
          parameters.push({ name: '@memberId', value: memberId });
        }
        query += ' ORDER BY c.createdAt DESC';

        const { resources } = await container.items.query({ query, parameters }).fetchAll();
        if (id) {
          if (resources.length === 0) return { status: 404, jsonBody: { error: 'Record not found' } };
          return { status: 200, jsonBody: resources[0] };
        }
        return { status: 200, jsonBody: resources };
      }

      if (method === 'POST') {
        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return { status: 400, jsonBody: { error: 'Invalid JSON' } };
        }

        const now = new Date().toISOString();
        const doc: Record<string, unknown> & { id: string; memberId?: string } = {
          ...body,
          id: (body.id as string) || uuidv4(),
          docType: DOC_TYPE,
          createdAt: now,
          updatedAt: now,
          createdBy: caller.email,
          updatedBy: caller.email,
          deleted: false,
        };

        const { resource } = await container.items.create(doc);

        deps.writeAuditLogFn({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: AUDIT_ACTIONS.CREATE_ASSESSMENT_PLAN,
          entity: 'assessment-plans',
          entityId: doc.id,
          memberId: (doc.memberId as string) || null,
          newValue: doc,
          ...meta,
        });

        return { status: 201, jsonBody: resource };
      }

      if (method === 'PUT') {
        const id = url.searchParams.get('id');
        if (!id) return { status: 400, jsonBody: { error: 'id query parameter is required' } };

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return { status: 400, jsonBody: { error: 'Invalid JSON' } };
        }

        const { resources: existing } = await container.items
          .query({
            query: 'SELECT * FROM c WHERE c.id = @id AND c.docType = @docType',
            parameters: [{ name: '@id', value: id }, { name: '@docType', value: DOC_TYPE }],
          })
          .fetchAll();

        if (existing.length === 0) return { status: 404, jsonBody: { error: 'Record not found' } };

        const prev = existing[0];
        const partitionValue = (prev.memberId as string) || (body.memberId as string);
        const updated = {
          ...prev,
          ...body,
          id,
          memberId: partitionValue,
          docType: DOC_TYPE,
          updatedAt: new Date().toISOString(),
          updatedBy: caller.email,
        };

        const { resource } = await container.item(id, partitionValue).replace(updated);

        deps.writeAuditLogFn({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: AUDIT_ACTIONS.UPDATE_ASSESSMENT_PLAN,
          entity: 'assessment-plans',
          entityId: id,
          memberId: partitionValue || null,
          previousValue: prev,
          newValue: updated,
          ...meta,
        });

        return { status: 200, jsonBody: resource };
      }

      if (method === 'DELETE') {
        const id = url.searchParams.get('id');
        if (!id) return { status: 400, jsonBody: { error: 'id query parameter is required' } };

        const { resources: existing } = await container.items
          .query({
            query: 'SELECT * FROM c WHERE c.id = @id AND c.docType = @docType',
            parameters: [{ name: '@id', value: id }, { name: '@docType', value: DOC_TYPE }],
          })
          .fetchAll();

        if (existing.length === 0) return { status: 404, jsonBody: { error: 'Record not found' } };

        const prev = existing[0];
        const partitionValue = prev.memberId as string;
        const deleted = {
          ...prev,
          deleted: true,
          deletedAt: new Date().toISOString(),
          deletedBy: caller.email,
        };
        await container.item(id, partitionValue).replace(deleted);

        deps.writeAuditLogFn({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: AUDIT_ACTIONS.DELETE_ASSESSMENT_PLAN,
          entity: 'assessment-plans',
          entityId: id,
          memberId: partitionValue || null,
          previousValue: prev,
          ...meta,
        });

        return { status: 200, jsonBody: { success: true } };
      }

      return { status: 405, jsonBody: { error: 'Method not allowed' } };
    } catch (error) {
      context.log('assessmentPlans error:', error);
      return { status: 500, jsonBody: { error: 'Internal server error' } };
    }
  };
}

const assessmentPlansHandler = createAssessmentPlansHandler();

app.http('assessmentPlans', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'assessment-plans',
  handler: assessmentPlansHandler,
});
