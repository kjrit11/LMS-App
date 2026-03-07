import { app, type HttpRequest, type HttpResponseInit } from '@azure/functions';
import { requireAuth } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta, completeAuditSession } from '../lib/auditLogger';
import { CONTAINERS } from '../lib/cosmosClient';

async function logoutHandler(request: HttpRequest): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const meta = getRequestMeta(request);
  const logoutTime = new Date().toISOString();
  if (caller.sessionId) {
    await completeAuditSession(caller.sessionId, logoutTime);
  }

  writeAuditLog({
    performedBy: caller.email,
    performedByName: caller.displayName,
    role: caller.role,
    action: AUDIT_ACTIONS.USER_LOGOUT,
    entity: CONTAINERS.USERS,
    entityId: caller.userId,
    sessionId: caller.sessionId ?? null,
    logoutTime,
    sessionStatus: caller.sessionId ? 'completed' : null,
    device: meta.userAgent,
    ...meta,
  });

  return { status: 200, jsonBody: { success: true } };
}

app.http('logout', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'auth/logout',
  handler: logoutHandler,
});
