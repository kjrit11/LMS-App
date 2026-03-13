import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAuth } from '../lib/auth';
import { AUDIT_ACTIONS, getRequestMeta, logAuditEvent } from '../lib/auditLogger';

const VALID_CONFIG_TYPES = ['navigation', 'branding', 'aiModels', 'personas', 'markets', 'sectionAccess'];

async function appConfigHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const container = getContainer(CONTAINERS.APPCONFIG);
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const configType = url.searchParams.get('type');
  const meta = getRequestMeta(request);

  try {
    // ── GET: Retrieve config ──
    if (method === 'GET') {
      if (configType) {
        const { resources } = await container.items
          .query({
            query: 'SELECT * FROM c WHERE c.configType = @type ORDER BY c.updatedAt DESC',
            parameters: [{ name: '@type', value: configType }],
          })
          .fetchAll();

        if (resources.length === 0) {
          return { status: 200, jsonBody: null };
        }
        return { status: 200, jsonBody: resources[0] };
      }

      // Return all config types
      const { resources } = await container.items
        .query({ query: 'SELECT * FROM c' })
        .fetchAll();

      return { status: 200, jsonBody: resources };
    }

    // ── PUT: Upsert config ──
    if (method === 'PUT') {
      if (!configType) {
        return { status: 400, jsonBody: { error: 'type query parameter is required' } };
      }
      if (!VALID_CONFIG_TYPES.includes(configType)) {
        return { status: 400, jsonBody: { error: `Invalid config type. Valid types: ${VALID_CONFIG_TYPES.join(', ')}` } };
      }

      let body: Record<string, unknown>;
      try { body = (await request.json()) as Record<string, unknown>; } catch { return { status: 400, jsonBody: { error: 'Invalid JSON' } }; }
      const payload = (body.data ?? body) as Record<string, unknown>;
      const selectionAccessAudit = (payload && typeof payload === 'object'
        ? payload.selectionAccessAudit
        : undefined) as Record<string, unknown> | undefined;
      const isSelectionAccessUpdate = configType === 'sectionAccess'
        || (selectionAccessAudit && typeof selectionAccessAudit === 'object');

      // Check if config already exists
      const { resources: existing } = await container.items
        .query({
          query: 'SELECT * FROM c WHERE c.configType = @type ORDER BY c.updatedAt DESC',
          parameters: [{ name: '@type', value: configType }],
        })
        .fetchAll();

      const now = new Date().toISOString();

      if (existing.length > 0) {
        // Update existing
        const prev = existing[0];
        const updated = {
          ...prev,
          data: payload,
          configType,
          updatedAt: now,
          updatedBy: caller.email,
        };
        const { resource } = await container.item(prev.id as string, configType).replace(updated);
        logAuditEvent({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: isSelectionAccessUpdate ? AUDIT_ACTIONS.ADMIN_UPDATE_SECTION_ACCESS : AUDIT_ACTIONS.ADMIN_UPDATE_SETTINGS,
          entity: CONTAINERS.APPCONFIG,
          entityId: String(prev.id),
          newValue: {
            configType,
            marketId: selectionAccessAudit?.marketId ?? null,
            personaId: selectionAccessAudit?.personaId ?? null,
            scopeKey: selectionAccessAudit?.scopeKey ?? null,
            changes: selectionAccessAudit?.changes ?? [],
            updatedBy: caller.email,
          },
          ...meta,
        });
        return { status: 200, jsonBody: resource };
      } else {
        // Create new
        const doc = {
          id: uuidv4(),
          configType,
          data: payload,
          createdAt: now,
          updatedAt: now,
          createdBy: caller.email,
        };
        const { resource } = await container.items.create(doc);
        logAuditEvent({
          performedBy: caller.email,
          performedByName: caller.displayName,
          role: caller.role,
          action: isSelectionAccessUpdate ? AUDIT_ACTIONS.ADMIN_UPDATE_SECTION_ACCESS : AUDIT_ACTIONS.ADMIN_UPDATE_SETTINGS,
          entity: CONTAINERS.APPCONFIG,
          entityId: String(doc.id),
          newValue: {
            configType,
            marketId: selectionAccessAudit?.marketId ?? null,
            personaId: selectionAccessAudit?.personaId ?? null,
            scopeKey: selectionAccessAudit?.scopeKey ?? null,
            changes: selectionAccessAudit?.changes ?? [],
            createdBy: caller.email,
          },
          ...meta,
        });
        return { status: 201, jsonBody: resource };
      }
    }

    return { status: 405, jsonBody: { error: 'Method not allowed' } };
  } catch (error) {
    _context.log('AppConfig error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('appConfig', {
  methods: ['GET', 'PUT'],
  authLevel: 'anonymous',
  route: 'config',
  handler: appConfigHandler,
});
