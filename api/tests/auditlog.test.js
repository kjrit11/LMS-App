const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = 'audit-log-test-secret';

const { signToken, requireAdmin } = require('../dist/lib/auth.js');
const { parseAuditFilters, buildAuditWhereClause, buildAuditResponse, withComputedSessionFields } = require('../dist/lib/auditLogQuery.js');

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
  const url = new URL('https://example.com/api/admin/audit-logs?user=admin@example.com&action=USER_LOGIN&sessionStatus=active&page=2&pageSize=25');
  const filters = parseAuditFilters(url);
  assert.equal(filters.user, 'admin@example.com');
  assert.equal(filters.action, 'USER_LOGIN');
  assert.equal(filters.sessionStatus, 'active');
  assert.equal(filters.page, 2);
  assert.equal(filters.pageSize, 25);

  const { whereClause, parameters } = buildAuditWhereClause(filters);
  assert.match(whereClause, /c\.performedBy/);
  assert.equal(parameters.length, 3);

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

test('computed session fields calculate active and completed durations', () => {
  const now = Date.parse('2026-03-07T18:00:00.000Z');

  const active = withComputedSessionFields({
    id: 'a1',
    action: 'USER_LOGIN',
    timestamp: '2026-03-07T17:00:00.000Z',
    loginTime: '2026-03-07T17:00:00.000Z',
    sessionStatus: 'active',
  }, now);
  assert.equal(active.sessionDuration, '01:00:00');
  assert.equal(active.sessionDurationSeconds, 3600);
  assert.equal(active.sessionStatus, 'active');

  const completed = withComputedSessionFields({
    id: 'c1',
    action: 'USER_LOGIN',
    timestamp: '2026-03-07T17:00:00.000Z',
    loginTime: '2026-03-07T17:00:00.000Z',
    logoutTime: '2026-03-07T17:47:39.000Z',
    sessionStatus: 'completed',
  }, now);
  assert.equal(completed.sessionDuration, '00:47:39');
  assert.equal(completed.sessionDurationSeconds, 2859);
  assert.equal(completed.sessionStatus, 'completed');
});
