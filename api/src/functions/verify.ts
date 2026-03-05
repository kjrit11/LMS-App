import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { requireAuth } from '../lib/auth';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';

async function verifyHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  try {
    // Verify user still exists and is active in the database
    const container = getContainer(CONTAINERS.USERS);
    const { resources } = await container.items
      .query({
        query: 'SELECT * FROM c WHERE c.id = @id',
        parameters: [{ name: '@id', value: caller.userId }],
      })
      .fetchAll();

    if (resources.length === 0) {
      return { status: 401, jsonBody: { error: 'User not found' } };
    }

    const user = resources[0];
    if (user.isActive === false) {
      return { status: 401, jsonBody: { error: 'Account has been deactivated' } };
    }

    return {
      status: 200,
      jsonBody: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        personaId: user.personaId ?? null,
      },
    };
  } catch (error) {
    _context.log('Verify error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('verify', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'verify',
  handler: verifyHandler,
});
