import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAdmin } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';

function escapeCsvField(value: unknown): string {
  const str = value == null ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function auditlogExportHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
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
    const query = `SELECT * FROM c ${whereClause} ORDER BY c.timestamp DESC`;

    const { resources: results } = await container.items
      .query({ query, parameters })
      .fetchAll();

    // Build CSV
    const headers = ['Timestamp', 'User Email', 'User Name', 'Role', 'Action', 'Entity', 'Entity ID', 'Member ID', 'Member Name', 'IP Address'];
    const rows = results.map((r: Record<string, unknown>) => [
      escapeCsvField(r.timestamp),
      escapeCsvField(r.performedBy),
      escapeCsvField(r.performedByName),
      escapeCsvField(r.role),
      escapeCsvField(r.action),
      escapeCsvField(r.entity),
      escapeCsvField(r.entityId),
      escapeCsvField(r.memberId),
      escapeCsvField(r.memberName),
      escapeCsvField(r.ipAddress),
    ].join(','));

    const csv = [headers.join(','), ...rows].join('\n');

    const meta = getRequestMeta(request);
    writeAuditLog({
      performedBy: caller.email,
      performedByName: caller.displayName,
      role: caller.role,
      action: AUDIT_ACTIONS.ADMIN_EXPORT_AUDIT_LOG,
      entity: CONTAINERS.AUDITLOG,
      newValue: { exportedCount: results.length },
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
    _context.log('Audit export error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('auditlogExport', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'auditlog/export',
  handler: auditlogExportHandler,
});
