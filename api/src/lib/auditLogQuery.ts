import type { SqlParameter } from '@azure/cosmos';

export interface AuditLogFilters {
  startDate?: string;
  endDate?: string;
  user?: string;
  action?: string;
  entity?: string;
  memberId?: string;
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

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    parameters,
  };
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
