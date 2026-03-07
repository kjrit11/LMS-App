import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAdmin } from '../lib/auth';
import { logAuditEvent, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';
import { buildAuditWhereClause, parseAuditFilters, withComputedSessionFields } from '../lib/auditLogQuery';

function escapeCsvField(value: unknown): string {
  const str = value == null ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function auditlogExportHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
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
    const query = `SELECT * FROM c ${whereClause} ORDER BY c.timestamp DESC`;

    const { resources: results } = await container.items
      .query({ query, parameters })
      .fetchAll();
    const normalizedResults = results.map((result: Record<string, unknown>) => withComputedSessionFields(result));

    // Build CSV
    const headers = [
      'Timestamp',
      'User Email',
      'User Name',
      'Role',
      'Action',
      'Entity',
      'Entity ID',
      'Member ID',
      'Member Name',
      'Login Time',
      'Logout Time',
      'Session Duration',
      'Session Status',
      'Session ID',
      'IP Address',
      'Device',
    ];
    const rows = normalizedResults.map((r: Record<string, unknown>) => [
      escapeCsvField(r.timestamp),
      escapeCsvField(r.performedBy),
      escapeCsvField(r.performedByName),
      escapeCsvField(r.role),
      escapeCsvField(r.action),
      escapeCsvField(r.entity),
      escapeCsvField(r.entityId),
      escapeCsvField(r.memberId),
      escapeCsvField(r.memberName),
      escapeCsvField(r.loginTime),
      escapeCsvField(r.logoutTime),
      escapeCsvField(r.sessionDuration),
      escapeCsvField(r.sessionStatus),
      escapeCsvField(r.sessionId),
      escapeCsvField(r.ipAddress),
      escapeCsvField(r.device),
    ].join(','));

    const csv = [headers.join(','), ...rows].join('\n');

    const meta = getRequestMeta(request);
    logAuditEvent({
      performedBy: caller.email,
      performedByName: caller.displayName,
      role: caller.role,
      action: AUDIT_ACTIONS.ADMIN_EXPORT_AUDIT_LOG,
      entity: CONTAINERS.AUDITLOG,
      newValue: { exportedCount: normalizedResults.length },
      ...meta,
    });

    return {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="audit-log-${new Date().toISOString().split('T')[0]}.csv"`,
      },
      body: csv,
    };
  } catch (error) {
    _context.log('Audit export error', {
      requestId,
      route: request.url,
      userId: caller.userId,
      userEmail: caller.email,
      message: (error as Error).message,
    });
    return { status: 500, jsonBody: { error: 'Failed to export audit log', requestId } };
  }
}

app.http('auditlogExport', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'auditlog/export',
  handler: auditlogExportHandler,
});

app.http('adminAuditLogsExport', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'admin/audit-logs/export',
  handler: auditlogExportHandler,
});
