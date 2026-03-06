import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAuth } from '../lib/auth';
import { AUDIT_ACTIONS, getRequestMeta, writeAuditLog } from '../lib/auditLogger';

type WorkflowEntityType =
  | 'care_plan_template'
  | 'assessment_plan_template'
  | 'template_section'
  | 'template_field'
  | 'template_goal'
  | 'template_intervention'
  | 'care_plan_instance'
  | 'assessment_plan_instance'
  | 'plan_field_value'
  | 'plan_goal_instance'
  | 'plan_intervention_instance'
  | 'plan_history'
  | 'status_history';

const ALLOWED_ENTITY_TYPES = new Set<WorkflowEntityType>([
  'care_plan_template',
  'assessment_plan_template',
  'template_section',
  'template_field',
  'template_goal',
  'template_intervention',
  'care_plan_instance',
  'assessment_plan_instance',
  'plan_field_value',
  'plan_goal_instance',
  'plan_intervention_instance',
  'plan_history',
  'status_history',
]);

interface HandlerDeps {
  requireAuthFn: typeof requireAuth;
  getContainerFn: typeof getContainer;
  writeAuditLogFn: typeof writeAuditLog;
}

function resolveContainer(entityType: WorkflowEntityType, moduleHint: unknown): string {
  const module = moduleHint === 'assessment' ? 'assessment' : 'care';
  if (entityType === 'assessment_plan_template' || entityType === 'assessment_plan_instance') {
    return CONTAINERS.ASSESSMENTS;
  }
  if (module === 'assessment') return CONTAINERS.ASSESSMENTS;
  return CONTAINERS.CAREPLANS;
}

function toSanitizedDocument(input: Record<string, unknown>): Record<string, unknown> {
  const entityType = input.entityType as WorkflowEntityType;
  if (!ALLOWED_ENTITY_TYPES.has(entityType)) {
    throw new Error(`Unsupported entityType: ${String(input.entityType)}`);
  }
  const id = (input.id as string) || uuidv4();
  const memberId = (input.memberId as string) || 'TEMPLATE_LIBRARY';
  const now = new Date().toISOString();
  return {
    ...input,
    id,
    memberId,
    entityType,
    docType: entityType,
    createdAt: (input.createdAt as string) || now,
    updatedAt: now,
    deleted: false,
  };
}

async function queryEntities(
  getContainerFn: typeof getContainer,
  containerName: string,
  filters: {
    entityType?: string | null;
    memberId?: string | null;
    module?: string | null;
    planId?: string | null;
    templateId?: string | null;
    limit: number;
  },
) {
  const params: Array<{ name: string; value: string | number }> = [];
  let query = 'SELECT TOP @limit * FROM c WHERE (NOT IS_DEFINED(c.deleted) OR c.deleted = false)';
  params.push({ name: '@limit', value: filters.limit });

  if (filters.entityType) {
    query += ' AND c.entityType = @entityType';
    params.push({ name: '@entityType', value: filters.entityType });
  }
  if (filters.memberId) {
    query += ' AND c.memberId = @memberId';
    params.push({ name: '@memberId', value: filters.memberId });
  }
  if (filters.module) {
    query += ' AND c.module = @module';
    params.push({ name: '@module', value: filters.module });
  }
  if (filters.planId) {
    query += ' AND c.planId = @planId';
    params.push({ name: '@planId', value: filters.planId });
  }
  if (filters.templateId) {
    query += ' AND c.templateId = @templateId';
    params.push({ name: '@templateId', value: filters.templateId });
  }
  query += ' ORDER BY c.updatedAt DESC';

  const { resources } = await getContainerFn(containerName).items.query({ query, parameters: params }).fetchAll();
  return resources;
}

export function createCareWorkflowEntitiesHandler(
  deps: HandlerDeps = {
    requireAuthFn: requireAuth,
    getContainerFn: getContainer,
    writeAuditLogFn: writeAuditLog,
  },
) {
  return async function careWorkflowEntitiesHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    let caller;
    try {
      caller = deps.requireAuthFn(request);
    } catch {
      return { status: 401, jsonBody: { error: 'Unauthorized' } };
    }

  const method = request.method.toUpperCase();
  const url = new URL(request.url);
  const meta = getRequestMeta(request);

  try {
    if (method === 'GET') {
      const entityType = url.searchParams.get('entityType');
      const memberId = url.searchParams.get('memberId');
      const module = url.searchParams.get('module');
      const planId = url.searchParams.get('planId');
      const templateId = url.searchParams.get('templateId');
      const limitRaw = Number(url.searchParams.get('limit') || '500');
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(2000, limitRaw)) : 500;

      const targetContainers = (entityType && ALLOWED_ENTITY_TYPES.has(entityType as WorkflowEntityType))
        ? [resolveContainer(entityType as WorkflowEntityType, module)]
        : [CONTAINERS.CAREPLANS, CONTAINERS.ASSESSMENTS];

      const [careRows, assessmentRows] = await Promise.all([
        targetContainers.includes(CONTAINERS.CAREPLANS)
          ? queryEntities(deps.getContainerFn, CONTAINERS.CAREPLANS, { entityType, memberId, module, planId, templateId, limit })
          : Promise.resolve([] as Record<string, unknown>[]),
        targetContainers.includes(CONTAINERS.ASSESSMENTS)
          ? queryEntities(deps.getContainerFn, CONTAINERS.ASSESSMENTS, { entityType, memberId, module, planId, templateId, limit })
          : Promise.resolve([] as Record<string, unknown>[]),
      ]);

      const items = [...careRows, ...assessmentRows]
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
        .slice(0, limit);

      deps.writeAuditLogFn({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.VIEW_WORKFLOW_ENTITY,
        entity: 'care-workflow-entities',
        entityId: `${entityType || 'all'}:${module || 'all'}`,
        memberId: memberId || null,
        newValue: { count: items.length, entityType: entityType || null, module: module || null, planId: planId || null },
        ...meta,
      });

      return { status: 200, jsonBody: items };
    }

    if (method === 'POST') {
      let body: Record<string, unknown>;
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        return { status: 400, jsonBody: { error: 'Invalid JSON' } };
      }

      const docsInput = Array.isArray(body.documents)
        ? (body.documents as Record<string, unknown>[])
        : [body];
      if (docsInput.length === 0) {
        return { status: 400, jsonBody: { error: 'No documents provided' } };
      }

      const persisted: Record<string, unknown>[] = [];
      for (const item of docsInput) {
        const doc = toSanitizedDocument(item);
        doc.updatedBy = caller.email;
        if (!doc.createdBy) doc.createdBy = caller.email;
        const containerName = resolveContainer(doc.entityType as WorkflowEntityType, doc.module);
        const { resource } = await deps.getContainerFn(containerName).items.upsert(doc);
        if (resource) persisted.push(resource as Record<string, unknown>);
      }

      deps.writeAuditLogFn({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.UPSERT_WORKFLOW_ENTITY,
        entity: 'care-workflow-entities',
        entityId: `batch:${persisted.length}`,
        memberId: null,
        newValue: {
          count: persisted.length,
          entityTypes: Array.from(new Set(persisted.map((p) => String(p.entityType || '')))).filter(Boolean),
        },
        ...meta,
      });

      return { status: 200, jsonBody: { items: persisted, count: persisted.length } };
    }

    return { status: 405, jsonBody: { error: 'Method not allowed' } };
  } catch (error) {
    context.log('careWorkflowEntities error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
  };
}

const careWorkflowEntitiesHandler = createCareWorkflowEntitiesHandler();

app.http('careWorkflowEntities', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'care-workflow-entities',
  handler: careWorkflowEntitiesHandler,
});
