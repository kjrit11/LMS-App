import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import bcrypt from 'bcryptjs';
import { getDb, runMigration } from '../lib/db';

const SEED_USERS = [
  { email: 'sarah.chen@careintelligence.com', password: 'CareDemo2026!', displayName: 'Sarah Chen', role: 'user' },
  { email: 'marcus.johnson@careintelligence.com', password: 'CareDemo2026!', displayName: 'Marcus Johnson', role: 'user' },
  { email: 'priya.patel@careintelligence.com', password: 'CareDemo2026!', displayName: 'Priya Patel', role: 'user' },
  { email: 'james.rivera@careintelligence.com', password: 'CareDemo2026!', displayName: 'James Rivera', role: 'user' },
  { email: 'lisa.thompson@careintelligence.com', password: 'CareDemo2026!', displayName: 'Lisa Thompson', role: 'user' },
  { email: 'david.nguyen@careintelligence.com', password: 'CareDemo2026!', displayName: 'David Nguyen', role: 'user' },
  { email: 'rachel.kim@careintelligence.com', password: 'CareDemo2026!', displayName: 'Rachel Kim', role: 'user' },
  { email: 'michael.brown@careintelligence.com', password: 'CareDemo2026!', displayName: 'Michael Brown', role: 'user' },
  { email: 'anna.garcia@careintelligence.com', password: 'CareDemo2026!', displayName: 'Anna Garcia', role: 'user' },
  { email: 'kevin.wright@careintelligence.com', password: 'CareDemo2026!', displayName: 'Kevin Wright', role: 'user' },
  { email: 'admin@careintelligence.com', password: 'AdminCare2026!', displayName: 'Platform Admin', role: 'admin' },
];

async function seedHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const seedSecret = process.env.SEED_SECRET;

  if (seedSecret) {
    let body: { secret?: string } = {};
    try {
      body = (await request.json()) as typeof body;
    } catch { /* ignore */ }

    const providedSecret = request.headers.get('x-seed-secret') || body.secret;
    if (providedSecret !== seedSecret) {
      return { status: 403, jsonBody: { error: 'Invalid seed secret' } };
    }
  }

  try {
    await runMigration();

    const sql = getDb();
    const results: string[] = [];

    for (const user of SEED_USERS) {
      const hash = await bcrypt.hash(user.password, 10);

      try {
        await sql`
          INSERT INTO users (email, password_hash, display_name, role)
          VALUES (${user.email}, ${hash}, ${user.displayName}, ${user.role})
          ON CONFLICT (email) DO UPDATE SET
            password_hash = ${hash},
            display_name = ${user.displayName},
            role = ${user.role}
        `;
        results.push(`✓ ${user.email} (${user.role})`);
      } catch (err) {
        results.push(`✗ ${user.email}: ${(err as Error).message}`);
      }
    }

    return {
      status: 200,
      jsonBody: {
        message: 'Seed completed',
        tables: 'Created/verified: users, care_plans, care_plan_goals, care_plan_tasks, assessment_responses, care_plan_versions',
        users: results,
      },
    };
  } catch (error) {
    context.log('Seed error:', error);
    return { status: 500, jsonBody: { error: 'Seed failed', details: (error as Error).message } };
  }
}

app.http('seed', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'seed',
  handler: seedHandler,
});
