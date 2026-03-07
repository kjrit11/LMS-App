import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAdmin } from '../lib/auth';
import { expireAuditSession, logAuditEvent, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';
import { buildAuditResponse, buildAuditWhereClause, parseAuditFilters, withComputedSessionFields } from '../lib/auditLogQuery';

async function auditlogHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const requestId = request.headers.get('x-request-id') || _context.invocationId;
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
    const filters = parseAuditFilters(url);
    const { whereClause, parameters } = buildAuditWhereClause(filters);
    const offset = (filters.page - 1) * filters.pageSize;

    // Get total count
    const countQuery = `SELECT VALUE COUNT(1) FROM c ${whereClause}`;
    const { resources: countResult } = await container.items
      .query({ query: countQuery, parameters })
      .fetchAll();
    const total = countResult[0] || 0;

    // Cosmos OFFSET/LIMIT values must be numeric literals, not SQL parameters.
    const dataQuery = `SELECT * FROM c ${whereClause} ORDER BY c.timestamp DESC OFFSET ${offset} LIMIT ${filters.pageSize}`;
    const { resources: results } = await container.items
      .query({
        query: dataQuery,
        parameters,
      })
      .fetchAll();

    const now = Date.now();
    const normalizedResults = await Promise.all(
      results.map(async (raw: Record<string, unknown>) => {
        const computed = withComputedSessionFields(raw, now);
        const becameExpired = raw.sessionStatus === 'active' && computed.sessionStatus === 'expired' && typeof raw.sessionId === 'string';
        if (becameExpired && typeof computed.logoutTime === 'string') {
          await expireAuditSession(raw.sessionId as string, computed.logoutTime);
        }
        return computed;
      }),
    );

    // Log the admin viewing the audit log
    const meta = getRequestMeta(request);
    logAuditEvent({
      performedBy: caller.email,
      performedByName: caller.displayName,
      role: caller.role,
      action: AUDIT_ACTIONS.ADMIN_VIEW_AUDIT_LOG,
      entity: CONTAINERS.AUDITLOG,
      ...meta,
    });

    return {
      status: 200,
      jsonBody: buildAuditResponse(normalizedResults, total, filters.page, filters.pageSize),
    };
  } catch (error) {
    _context.log('Audit log query error', {
      requestId,
      route: request.url,
      userId: caller.userId,
      userEmail: caller.email,
      message: (error as Error).message,
    });
    return { status: 500, jsonBody: { error: 'Failed to load audit log', requestId } };
  }
}

app.http('auditlog', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'auditlog',
  handler: auditlogHandler,
});

app.http('adminAuditLogs', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'admin/audit-logs',
  handler: auditlogHandler,
});
