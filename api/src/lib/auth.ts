import jwt from 'jsonwebtoken';
import type { HttpRequest } from '@azure/functions';

/* ═══════════════════════════════════════════════════════════════
   AUTH — JWT token management and request authorization
   ═══════════════════════════════════════════════════════════════ */

export interface AuthUser {
  userId: string;
  email: string;
  displayName: string;
  role: string;
  sessionId?: string;
  tokenExpiresAt?: string;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set');
  }
  return secret;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, getJwtSecret(), { expiresIn: '8h' });
}

export function verifyToken(token: string): AuthUser {
  const decoded = jwt.verify(token, getJwtSecret()) as AuthUser & { exp?: number };
  return {
    ...decoded,
    tokenExpiresAt: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : undefined,
  };
}

export function getUserFromRequest(request: HttpRequest): AuthUser | null {
  // Azure SWA strips the standard Authorization header — use X-Auth-Token instead,
  // with fallback to Authorization for non-SWA environments.
  const customHeader = request.headers.get('x-auth-token');
  const authHeader = request.headers.get('authorization');
  let token: string | null = null;

  if (customHeader) {
    token = customHeader;
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  }

  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function requireAuth(request: HttpRequest): AuthUser {
  const user = getUserFromRequest(request);
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

export function requireAdmin(request: HttpRequest): AuthUser {
  const user = requireAuth(request);
  if (user.role !== 'admin' && user.role !== 'super_admin') {
    throw new Error('Forbidden');
  }
  return user;
}
