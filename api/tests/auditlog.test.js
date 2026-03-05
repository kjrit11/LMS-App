const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = 'audit-log-test-secret';

const { signToken, requireAdmin } = require('../dist/lib/auth.js');
const { parseAuditFilters, buildAuditWhereClause, buildAuditResponse } = require('../dist/lib/auditLogQuery.js');

function mockRequest(headers = {}) {
  const normalized = new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return {
    headers: {
      get(name) {
        return normalized.get(String(name).toLowerCase()) || null;
      },
    },
  };
}

test('requireAdmin allows admin and super_admin', () => {
  const adminToken = signToken({ userId: '1', email: 'admin@example.com', displayName: 'Admin', role: 'admin' });
  const superToken = signToken({ userId: '2', email: 'super@example.com', displayName: 'Super', role: 'super_admin' });

  assert.equal(requireAdmin(mockRequest({ 'x-auth-token': adminToken })).email, 'admin@example.com');
  assert.equal(requireAdmin(mockRequest({ 'x-auth-token': superToken })).email, 'super@example.com');
});

test('requireAdmin rejects non-admin and missing token', () => {
  const mgrToken = signToken({ userId: '3', email: 'mgr@example.com', displayName: 'Manager', role: 'manager' });

  assert.throws(() => requireAdmin(mockRequest({ 'x-auth-token': mgrToken })), /Forbidden/);
  assert.throws(() => requireAdmin(mockRequest()), /Unauthorized/);
});

test('audit filter parser and response shape are stable', () => {
  const url = new URL('https://example.com/api/admin/audit-logs?user=admin@example.com&action=USER_LOGIN&page=2&pageSize=25');
  const filters = parseAuditFilters(url);
  assert.equal(filters.user, 'admin@example.com');
  assert.equal(filters.action, 'USER_LOGIN');
  assert.equal(filters.page, 2);
  assert.equal(filters.pageSize, 25);

  const { whereClause, parameters } = buildAuditWhereClause(filters);
  assert.match(whereClause, /c\.performedBy/);
  assert.equal(parameters.length, 2);

  const payload = buildAuditResponse([{ id: 'x' }], 101, 2, 25);
  assert.deepEqual(payload, {
    items: [{ id: 'x' }],
    page: 2,
    pageSize: 25,
    total: 101,
    results: [{ id: 'x' }],
    offset: 25,
    limit: 25,
  });
});
