const test = require('node:test');
const assert = require('node:assert/strict');

const { createAssessmentPlansHandler } = require('../dist/functions/assessmentPlans.js');

function makeRequest({ method = 'GET', url = 'https://example.com/api/assessment-plans', headers = {}, body } = {}) {
  const normalized = new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return {
    method,
    url,
    headers: {
      get(name) {
        return normalized.get(String(name).toLowerCase()) || null;
      },
    },
    async json() {
      if (body === undefined) throw new Error('no body');
      return body;
    },
  };
}

function makeContext() {
  return { log() {} };
}

test('assessment plans returns 401 when auth fails', async () => {
  const handler = createAssessmentPlansHandler({
    requireAuthFn() {
      throw new Error('Unauthorized');
    },
    getContainerFn() {
      throw new Error('should not reach container');
    },
    writeAuditLogFn() {},
  });

  const res = await handler(makeRequest(), makeContext());
  assert.equal(res.status, 401);
  assert.deepEqual(res.jsonBody, { error: 'Unauthorized' });
});

test('assessment plans GET returns records for authorized caller', async () => {
  let capturedQuery = null;
  const fakeResources = [{ id: 'ap-1', docType: 'assessment-plan', memberId: 'MBR-001' }];
  const handler = createAssessmentPlansHandler({
    requireAuthFn() {
      return { email: 'admin@example.com', displayName: 'Admin', role: 'admin' };
    },
    getContainerFn() {
      return {
        items: {
          query(q) {
            capturedQuery = q;
            return {
              fetchAll: async () => ({ resources: fakeResources }),
            };
          },
        },
      };
    },
    writeAuditLogFn() {},
  });

  const res = await handler(
    makeRequest({ method: 'GET', url: 'https://example.com/api/assessment-plans?memberId=MBR-001' }),
    makeContext(),
  );

  assert.equal(res.status, 200);
  assert.deepEqual(res.jsonBody, fakeResources);
  assert.ok(capturedQuery.query.includes('c.docType = @docType'));
  assert.ok(capturedQuery.parameters.some((p) => p.name === '@memberId' && p.value === 'MBR-001'));
});

