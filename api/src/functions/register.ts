import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAuth } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta } from '../lib/auditLogger';

interface RegisterBody {
  email?: string;
  password?: string;
  displayName?: string;
  role?: string;
}

async function registerHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return { status: 400, jsonBody: { error: 'Invalid JSON' } };
  }

  const { email, password, displayName, role } = body;
  if (!email || !password || !displayName) {
    return { status: 400, jsonBody: { error: 'Email, password, and displayName are required' } };
  }

  const validRoles = ['admin', 'care_coordinator', 'manager'];
  const userRole = role && validRoles.includes(role) ? role : 'care_coordinator';

  try {
    const container = getContainer(CONTAINERS.USERS);
    const trimmedEmail = email.toLowerCase().trim();

    // Check for duplicate email
    const { resources: existing } = await container.items
      .query({
        query: 'SELECT c.id FROM c WHERE c.email = @email',
        parameters: [{ name: '@email', value: trimmedEmail }],
      })
      .fetchAll();

    if (existing.length > 0) {
      return { status: 409, jsonBody: { error: 'Email already registered' } };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    const userId = uuidv4();

    const userDoc = {
      id: userId,
      email: trimmedEmail,
      passwordHash,
      displayName,
      role: userRole,
      personaId: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      createdBy: caller.email,
    };

    await container.items.create(userDoc);

    const meta = getRequestMeta(request);
    writeAuditLog({
      performedBy: caller.email,
      performedByName: caller.displayName,
      role: caller.role,
      action: AUDIT_ACTIONS.USER_REGISTERED,
      entity: CONTAINERS.USERS,
      entityId: userId,
      newValue: { email: trimmedEmail, displayName, role: userRole },
      ...meta,
    });

    return {
      status: 201,
      jsonBody: {
        id: userId,
        email: trimmedEmail,
        displayName,
        role: userRole,
        isActive: true,
        createdAt: now,
      },
    };
  } catch (error) {
    _context.log('Register error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('register', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'register',
  handler: registerHandler,
});
