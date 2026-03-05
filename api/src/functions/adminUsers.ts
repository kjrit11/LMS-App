import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { requireAdmin } from '../lib/auth';
import { writeAuditLog, AUDIT_ACTIONS, getRequestMeta, type AuditAction } from '../lib/auditLogger';

function stripPassword(user: Record<string, unknown>) {
  const { passwordHash: _, ...safe } = user;
  // Add password status indicator (without exposing the hash)
  const passwordStatus = user.passwordHash ? 'set' : 'not_set';
  return { ...safe, passwordStatus };
}

async function adminUsersHandler(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  let caller;
  try {
    caller = requireAdmin(request);
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === 'Forbidden') return { status: 403, jsonBody: { error: 'Admin access required' } };
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const container = getContainer(CONTAINERS.USERS);
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const meta = getRequestMeta(request);

  try {
    // ── GET: List all users ──
    if (method === 'GET') {
      const id = url.searchParams.get('id');

      if (id) {
        const { resources } = await container.items
          .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
          .fetchAll();
        if (resources.length === 0) return { status: 404, jsonBody: { error: 'User not found' } };
        return { status: 200, jsonBody: stripPassword(resources[0]) };
      }

      const { resources } = await container.items
        .query({ query: 'SELECT * FROM c ORDER BY c.createdAt DESC' })
        .fetchAll();

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.ADMIN_VIEW_USERS,
        entity: CONTAINERS.USERS,
        ...meta,
      });

      return { status: 200, jsonBody: resources.map(stripPassword) };
    }

    // ── POST: Create user ──
    if (method === 'POST') {
      let body: { email?: string; password?: string; displayName?: string; role?: string; personaId?: string };
      try { body = (await request.json()) as typeof body; } catch { return { status: 400, jsonBody: { error: 'Invalid JSON' } }; }

      const { email, password, displayName, role, personaId } = body;
      if (!email || !password || !displayName) {
        return { status: 400, jsonBody: { error: 'email, password, and displayName are required' } };
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { status: 400, jsonBody: { error: 'Invalid email format. Please provide a valid email address.' } };
      }

      // Validate password strength
      if (password.length < 8) {
        return { status: 400, jsonBody: { error: 'Password must be at least 8 characters long' } };
      }

      const trimmedEmail = email.toLowerCase().trim();
      const { resources: existing } = await container.items
        .query({ query: 'SELECT c.id FROM c WHERE c.email = @email', parameters: [{ name: '@email', value: trimmedEmail }] })
        .fetchAll();

      if (existing.length > 0) return { status: 409, jsonBody: { error: 'Email already registered' } };

      const passwordHash = await bcrypt.hash(password, 10);
      const now = new Date().toISOString();
      const userId = uuidv4();
      const userDoc = {
        id: userId,
        email: trimmedEmail,
        passwordHash,
        displayName,
        role: role || 'care_coordinator',
        personaId: personaId || null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        createdBy: caller.email,
      };

      await container.items.create(userDoc);

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.USER_CREATED,
        entity: CONTAINERS.USERS,
        entityId: userId,
        newValue: { email: trimmedEmail, displayName, role: userDoc.role },
        ...meta,
      });

      return { status: 201, jsonBody: stripPassword(userDoc) };
    }

    // ── PUT: Update user ──
    if (method === 'PUT') {
      const id = url.searchParams.get('id');
      if (!id) return { status: 400, jsonBody: { error: 'id is required' } };

      let body: Record<string, unknown>;
      try { body = (await request.json()) as Record<string, unknown>; } catch { return { status: 400, jsonBody: { error: 'Invalid JSON' } }; }

      const { resources: existing } = await container.items
        .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
        .fetchAll();

      if (existing.length === 0) return { status: 404, jsonBody: { error: 'User not found' } };

      const prev = existing[0];
      const partitionValue = prev.email as string;

      // Validate email if it's being changed (should not change partition key)
      if (body.email && body.email !== partitionValue) {
        return { status: 400, jsonBody: { error: 'Email cannot be changed after user creation (partition key constraint)' } };
      }

      // Determine audit action
      let action: AuditAction = AUDIT_ACTIONS.USER_UPDATED;
      if (body.isActive === false && prev.isActive !== false) {
        action = AUDIT_ACTIONS.USER_DEACTIVATED;
      } else if (body.role && body.role !== prev.role) {
        action = AUDIT_ACTIONS.USER_ROLE_CHANGED;
      }

      // Handle password change
      if (body.password) {
        const password = body.password as string;
        if (password.length < 8) {
          return { status: 400, jsonBody: { error: 'Password must be at least 8 characters long' } };
        }
        body.passwordHash = await bcrypt.hash(password, 10);
        delete body.password;
        // Log password change in audit
        if (action === AUDIT_ACTIONS.USER_UPDATED) {
          action = 'USER_PASSWORD_CHANGED' as AuditAction;
        }
      }

      const updated = {
        ...prev,
        ...body,
        id, // Don't allow id change
        email: partitionValue, // Don't allow email change (partition key)
        updatedAt: new Date().toISOString(),
        updatedBy: caller.email,
      };

      await container.item(id, partitionValue).replace(updated);

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action,
        entity: CONTAINERS.USERS,
        entityId: id,
        previousValue: stripPassword(prev),
        newValue: stripPassword(updated),
        ...meta,
      });

      return { status: 200, jsonBody: stripPassword(updated) };
    }

    // ── DELETE: Remove user ──
    if (method === 'DELETE') {
      const id = url.searchParams.get('id');
      if (!id) return { status: 400, jsonBody: { error: 'id is required' } };

      const { resources: existing } = await container.items
        .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
        .fetchAll();

      if (existing.length === 0) return { status: 404, jsonBody: { error: 'User not found' } };

      const user = existing[0];

      // Prevent deleting yourself
      if (user.email === caller.email) {
        return { status: 400, jsonBody: { error: 'Cannot delete your own account' } };
      }

      // Prevent deleting the last active admin account
      if (user.role === 'admin' && user.isActive !== false) {
        const { resources: adminCounts } = await container.items
          .query({
            query: "SELECT VALUE COUNT(1) FROM c WHERE c.role = 'admin' AND (NOT IS_DEFINED(c.isActive) OR c.isActive = true)",
          })
          .fetchAll();
        const activeAdminCount = Number(adminCounts[0] ?? 0);
        if (activeAdminCount <= 1) {
          return { status: 400, jsonBody: { error: 'Cannot delete the last active admin account' } };
        }
      }

      await container.item(id, user.email as string).delete();

      writeAuditLog({
        performedBy: caller.email,
        performedByName: caller.displayName,
        role: caller.role,
        action: AUDIT_ACTIONS.USER_DELETED,
        entity: CONTAINERS.USERS,
        entityId: id,
        previousValue: stripPassword(user),
        ...meta,
      });

      return { status: 200, jsonBody: { success: true } };
    }

    return { status: 405, jsonBody: { error: 'Method not allowed' } };
  } catch (error) {
    _context.log('Admin users error:', error);
    return { status: 500, jsonBody: { error: 'Internal server error' } };
  }
}

app.http('adminUsers', {
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'useradmin',
  handler: adminUsersHandler,
});
