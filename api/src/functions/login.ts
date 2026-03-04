import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import bcrypt from 'bcryptjs';
import { getDb } from '../lib/db';
import { signToken } from '../lib/auth';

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
    const sql = getDb();
    const rows = await sql`
      SELECT id, email, password_hash, display_name, role
      FROM users
      WHERE email = ${email.toLowerCase().trim()}
    `;

    if (rows.length === 0) {
      return { status: 401, jsonBody: { error: 'Invalid credentials' } };
    }

    const user = rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return { status: 401, jsonBody: { error: 'Invalid credentials' } };
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      displayName: user.display_name,
      role: user.role,
    });

    return {
      status: 200,
      jsonBody: {
        token,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          role: user.role,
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
