import { app } from '@azure/functions';
import { CONTAINERS } from '../lib/cosmosClient';
import { AUDIT_ACTIONS } from '../lib/auditLogger';
import { createCrudHandler } from '../lib/crudHelper';

const handler = createCrudHandler({
  containerName: CONTAINERS.CAREPLANS,
  partitionKeyField: 'memberId',
  listFilterField: 'memberId',
  actions: {
    create: AUDIT_ACTIONS.CREATE_CAREPLAN,
    update: AUDIT_ACTIONS.UPDATE_CAREPLAN,
    delete: AUDIT_ACTIONS.DELETE_CAREPLAN,
  },
});

app.http('carePlans', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'careplans',
  handler,
});
