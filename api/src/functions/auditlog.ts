import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAdmin } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';

async function auditlogHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAdmin(request);
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === 'Forbidden') return { status: 403, jsonBody: { error: 'Admin access required' } };
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  try {
    const container = getContainer(CONTAINERS.AUDITLOG);
    const url = new URL(request.url);

    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const performedBy = url.searchParams.get('performedBy');
    const action = url.searchParams.get('action');
    const entity = url.searchParams.get('entity');
    const memberId = url.searchParams.get('memberId');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '100', 10), 500);
    const offset = parseInt(url.searchParams.get('offset') || '0', 10);

    // Build dynamic query
    const conditions: string[] = [];
    const parameters: { name: string; value: string }[] = [];

    if (startDate) {
      conditions.push('c.timestamp >= @startDate');
      parameters.push({ name: '@startDate', value: startDate });
    }
    if (endDate) {
      conditions.push('c.timestamp <= @endDate');
      parameters.push({ name: '@endDate', value: endDate });
    }
    if (performedBy) {
      conditions.push('c.performedBy = @performedBy');
      parameters.push({ name: '@performedBy', value: performedBy });
    }
    if (action) {
      conditions.push('c.action = @action');
      parameters.push({ name: '@action', value: action });
    }
    if (entity) {
      conditions.push('c.entity = @entity');
      parameters.push({ name: '@entity', value: entity });
    }
    if (memberId) {
      conditions.push('c.memberId = @memberId');
      parameters.push({ name: '@memberId', value: memberId });
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT VALUE COUNT(1) FROM c ${whereClause}`;
    const { resources: countResult } = await container.items
      .query({ query: countQuery, parameters })
      .fetchAll();
    const total = countResult[0] || 0;

    // Get paginated results
    const dataQuery = `SELECT * FROM c ${whereClause} ORDER BY c.timestamp DESC OFFSET @offset LIMIT @limit`;
    const { resources: results } = await container.items
      .query({
        query: dataQuery,
        parameters: [
          ...parameters,
          { name: '@offset', value: offset.toString() },
          { name: '@limit', value: limit.toString() },
        ],
      })
      .fetchAll();

    // Log the admin viewing the audit log
    const meta = getRequestMeta(request);
    writeAuditLog({
      performedBy: caller.email,
      performedByName: caller.displayName,
      role: caller.role,
      action: AUDIT_ACTIONS.ADMIN_VIEW_AUDIT_LOG,
      entity: CONTAINERS.AUDITLOG,
      ...meta,
    });

    return {
      status: 200,
      jsonBody: { total, offset, limit, results },
    };
  } catch (error) {
    _context.log('Audit log query error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('auditlog', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'auditlog',
  handler: auditlogHandler,
});
