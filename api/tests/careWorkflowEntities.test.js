const test = require('node:test');
const assert = require('node:assert/strict');

const { createCareWorkflowEntitiesHandler } = require('../dist/functions/careWorkflowEntities.js');

function makeRequest({ method = 'GET', url = 'https://example.com/api/care-workflow-entities', headers = {}, body } = {}) {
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

test('workflow entities returns 401 when auth fails', async () => {
  const handler = createCareWorkflowEntitiesHandler({
    requireAuthFn() {
      throw new Error('Unauthorized');
    },
    getContainerFn() {
      throw new Error('should not query container');
    },
    writeAuditLogFn() {},
  });

  const res = await handler(makeRequest(), makeContext());
  assert.equal(res.status, 401);
  assert.deepEqual(res.jsonBody, { error: 'Unauthorized' });
});

test('workflow entities POST upserts valid entity records', async () => {
  const upserted = [];
  const handler = createCareWorkflowEntitiesHandler({
    requireAuthFn() {
      return { email: 'admin@careintelligence.com', displayName: 'Admin', role: 'admin' };
    },
    getContainerFn() {
      return {
        items: {
          async upsert(doc) {
            upserted.push(doc);
            return { resource: doc };
          },
          query() {
            return { fetchAll: async () => ({ resources: [] }) };
          },
        },
      };
    },
    writeAuditLogFn() {},
  });

  const payload = {
    documents: [
      {
        id: 'tpl-1',
        entityType: 'care_plan_template',
        module: 'care',
        memberId: 'TEMPLATE_LIBRARY',
        templateId: 'tpl-1',
      },
      {
        id: 'cp-1::field::goalStatement',
        entityType: 'plan_field_value',
        module: 'care',
        memberId: 'MBR-001',
        planId: 'cp-1',
        fieldName: 'goalStatement',
        fieldValue: 'Close diabetes gaps',
      },
    ],
  };

  const res = await handler(makeRequest({ method: 'POST', body: payload }), makeContext());
  assert.equal(res.status, 200);
  assert.equal(res.jsonBody.count, 2);
  assert.equal(upserted.length, 2);
  assert.equal(upserted[0].docType, 'care_plan_template');
  assert.equal(upserted[1].docType, 'plan_field_value');
});
