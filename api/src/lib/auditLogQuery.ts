import type { SqlParameter } from '@azure/cosmos';

export interface AuditLogFilters {
  startDate?: string;
  endDate?: string;
  user?: string;
  action?: string;
  entity?: string;
  memberId?: string;
  sessionStatus?: string;
  page: number;
  pageSize: number;
}

export interface AuditLogApiResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  // Backward-compat fields
  results: T[];
  offset: number;
  limit: number;
}

export function parseAuditFilters(url: URL): AuditLogFilters {
  const pageParam = Number(url.searchParams.get('page') || '1');
  const pageSizeParam = Number(url.searchParams.get('pageSize') || url.searchParams.get('limit') || '50');
  const offsetParam = Number(url.searchParams.get('offset') || '0');

  const pageSize = Number.isFinite(pageSizeParam) ? Math.min(Math.max(Math.floor(pageSizeParam), 1), 200) : 50;
  const pageFromOffset = Math.floor(Math.max(offsetParam, 0) / pageSize) + 1;
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : pageFromOffset;

  return {
    startDate: url.searchParams.get('startDate') || undefined,
    endDate: url.searchParams.get('endDate') || undefined,
    user: url.searchParams.get('user') || url.searchParams.get('performedBy') || undefined,
    action: url.searchParams.get('action') || undefined,
    entity: url.searchParams.get('entity') || undefined,
    memberId: url.searchParams.get('memberId') || undefined,
    sessionStatus: url.searchParams.get('sessionStatus') || undefined,
    page,
    pageSize,
  };
}

export function buildAuditWhereClause(filters: AuditLogFilters): { whereClause: string; parameters: SqlParameter[] } {
  const conditions: string[] = [];
  const parameters: SqlParameter[] = [];

  if (filters.startDate) {
    conditions.push('c.timestamp >= @startDate');
    parameters.push({ name: '@startDate', value: filters.startDate });
  }
  if (filters.endDate) {
    conditions.push('c.timestamp <= @endDate');
    parameters.push({ name: '@endDate', value: filters.endDate });
  }
  if (filters.user) {
    // Keep indexed equality lookup for primary field.
    conditions.push('(c.performedBy = @user OR CONTAINS(LOWER(c.performedByName), LOWER(@user)))');
    parameters.push({ name: '@user', value: filters.user });
  }
  if (filters.action) {
    conditions.push('c.action = @action');
    parameters.push({ name: '@action', value: filters.action });
  }
  if (filters.entity) {
    conditions.push('c.entity = @entity');
    parameters.push({ name: '@entity', value: filters.entity });
  }
  if (filters.memberId) {
    conditions.push('c.memberId = @memberId');
    parameters.push({ name: '@memberId', value: filters.memberId });
  }
  if (filters.sessionStatus) {
    conditions.push('c.sessionStatus = @sessionStatus');
    parameters.push({ name: '@sessionStatus', value: filters.sessionStatus });
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    parameters,
  };
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function withComputedSessionFields<T extends Record<string, unknown>>(entry: T, now = Date.now()): T {
  const next = { ...entry } as Record<string, unknown>;
  const loginTime = typeof next.loginTime === 'string' ? next.loginTime : (typeof next.timestamp === 'string' ? next.timestamp : null);
  if (!loginTime) return entry;

  const loginMs = Date.parse(loginTime);
  if (!Number.isFinite(loginMs)) return entry;

  const sessionStatus = typeof next.sessionStatus === 'string' ? next.sessionStatus : (next.action === 'USER_LOGIN' ? 'active' : null);
  const logoutTime = typeof next.logoutTime === 'string' ? next.logoutTime : null;
  const expiresAt = typeof next.sessionExpiresAt === 'string' ? next.sessionExpiresAt : null;

  let effectiveEndMs = now;
  let computedStatus: string | null = sessionStatus;

  if (logoutTime) {
    effectiveEndMs = Date.parse(logoutTime);
    computedStatus = sessionStatus || 'completed';
  } else if (sessionStatus === 'active' && expiresAt && Date.parse(expiresAt) <= now) {
    effectiveEndMs = Date.parse(expiresAt);
    computedStatus = 'expired';
    next.logoutTime = expiresAt;
  }

  const durationSeconds = Math.max(0, Math.round((effectiveEndMs - loginMs) / 1000));
  next.sessionDurationSeconds = durationSeconds;
  next.sessionDuration = formatDuration(durationSeconds);
  next.sessionStatus = computedStatus;

  return next as T;
}

export function buildAuditResponse<T>(items: T[], total: number, page: number, pageSize: number): AuditLogApiResponse<T> {
  const offset = (page - 1) * pageSize;
  return {
    items,
    page,
    pageSize,
    total,
    results: items,
    offset,
    limit: pageSize,
  };
}
