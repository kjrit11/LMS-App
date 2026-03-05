import { app } from '@azure/functions';
import { CONTAINERS } from '../lib/cosmosClient';
import { AUDIT_ACTIONS } from '../lib/auditLogger';
import { createCrudHandler } from '../lib/crudHelper';

const handler = createCrudHandler({
  containerName: CONTAINERS.OUTREACH,
  partitionKeyField: 'memberId',
  listFilterField: 'memberId',
  actions: {
    create: AUDIT_ACTIONS.CREATE_OUTREACH,
    update: AUDIT_ACTIONS.UPDATE_OUTREACH,
    delete: AUDIT_ACTIONS.DELETE_OUTREACH,
  },
});

app.http('outreach', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'outreach',
  handler,
});
