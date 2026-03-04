import { app, type HttpRequest, type HttpResponseInit } from '@azure/functions';
import { getUserFromRequest } from '../lib/auth';

async function meHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const user = getUserFromRequest(request);
  if (!user) {
    return { status: 401, jsonBody: { error: 'Invalid or expired token' } };
  }

  return {
    status: 200,
    jsonBody: {
      id: user.userId,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
  };
}

app.http('me', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'auth/me',
  handler: meHandler,
});
