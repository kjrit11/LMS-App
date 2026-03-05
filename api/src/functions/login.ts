import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import bcrypt from 'bcryptjs';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { signToken } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';

async function loginHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return { status: 400, jsonBody: { error: 'Invalid JSON' } };
  }

  const { email, password } = body;
  if (!email || !password) {
    return { status: 400, jsonBody: { error: 'Email and password are required' } };
  }

  try {
    const container = getContainer(CONTAINERS.USERS);
    const trimmedEmail = email.toLowerCase().trim();

    const { resources } = await container.items
      .query({
        query: 'SELECT * FROM c WHERE c.email = @email',
        parameters: [{ name: '@email', value: trimmedEmail }],
      })
      .fetchAll();

    if (resources.length === 0) {
      return { status: 401, jsonBody: { error: 'Invalid credentials' } };
    }

    const user = resources[0];

    if (user.isActive === false) {
      return { status: 401, jsonBody: { error: 'Account has been deactivated' } };
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return { status: 401, jsonBody: { error: 'Invalid credentials' } };
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    });

    const meta = getRequestMeta(request);
    writeAuditLog({
      performedBy: user.email,
      performedByName: user.displayName,
      role: user.role,
      action: AUDIT_ACTIONS.USER_LOGIN,
      entity: CONTAINERS.USERS,
      entityId: user.id,
      ...meta,
    });

    return {
      status: 200,
      jsonBody: {
        token,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          personaId: user.personaId ?? null,
        },
      },
    };
  } catch (error) {
    _context.log('Login error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('login', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'auth/login',
  handler: loginHandler,
});
