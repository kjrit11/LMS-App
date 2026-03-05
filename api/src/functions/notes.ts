import { app } from '@azure/functions';
import { CONTAINERS } from '../lib/cosmosClient';
import { AUDIT_ACTIONS } from '../lib/auditLogger';
import { createCrudHandler } from '../lib/crudHelper';

const handler = createCrudHandler({
  containerName: CONTAINERS.NOTES,
  partitionKeyField: 'memberId',
  listFilterField: 'memberId',
  actions: {
    create: AUDIT_ACTIONS.CREATE_NOTE,
    update: AUDIT_ACTIONS.UPDATE_NOTE,
    delete: AUDIT_ACTIONS.DELETE_NOTE,
  },
});

app.http('notes', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'notes',
  handler,
});
