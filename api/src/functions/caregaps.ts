import { app } from '@azure/functions';
import { CONTAINERS } from '../lib/cosmosClient';
import { AUDIT_ACTIONS } from '../lib/auditLogger';
import { createCrudHandler } from '../lib/crudHelper';

const handler = createCrudHandler({
  containerName: CONTAINERS.CAREGAPS,
  partitionKeyField: 'memberId',
  listFilterField: 'memberId',
  actions: {
    create: AUDIT_ACTIONS.CREATE_CAREGAP,
    update: AUDIT_ACTIONS.UPDATE_CAREGAP,
    delete: AUDIT_ACTIONS.CLOSE_CAREGAP,
  },
});

app.http('caregaps', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'caregaps',
  handler,
});
