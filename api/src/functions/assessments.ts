import { app } from '@azure/functions';
import { CONTAINERS } from '../lib/cosmosClient';
import { AUDIT_ACTIONS } from '../lib/auditLogger';
import { createCrudHandler } from '../lib/crudHelper';

const handler = createCrudHandler({
  containerName: CONTAINERS.ASSESSMENTS,
  partitionKeyField: 'memberId',
  listFilterField: 'memberId',
  actions: {
    create: AUDIT_ACTIONS.CREATE_ASSESSMENT,
    update: AUDIT_ACTIONS.UPDATE_ASSESSMENT,
    delete: AUDIT_ACTIONS.DELETE_ASSESSMENT,
  },
});

app.http('assessments', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'assessments',
  handler,
});
