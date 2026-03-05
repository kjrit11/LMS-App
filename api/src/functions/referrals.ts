import { app } from '@azure/functions';
import { CONTAINERS } from '../lib/cosmosClient';
import { AUDIT_ACTIONS } from '../lib/auditLogger';
import { createCrudHandler } from '../lib/crudHelper';

const handler = createCrudHandler({
  containerName: CONTAINERS.REFERRALS,
  partitionKeyField: 'memberId',
  listFilterField: 'memberId',
  actions: {
    create: AUDIT_ACTIONS.CREATE_REFERRAL,
    update: AUDIT_ACTIONS.UPDATE_REFERRAL,
    delete: AUDIT_ACTIONS.DELETE_REFERRAL,
  },
});

app.http('referrals', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'referrals',
  handler,
});
