import type { VercelRequest, VercelResponse } from '@vercel/node';
import bcrypt from 'bcryptjs';
import { getDb, runMigration } from './_lib/db';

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Protect seed endpoint with a secret
  const seedSecret = process.env.SEED_SECRET;
  const providedSecret = req.headers['x-seed-secret'] || req.body?.secret;

  if (seedSecret && providedSecret !== seedSecret) {
    return res.status(403).json({ error: 'Invalid seed secret' });
  }

  try {
    // Run database migration first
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

    return res.status(200).json({
      message: 'Seed completed',
      tables: 'Created/verified: users, care_plans, care_plan_goals, care_plan_tasks, assessment_responses, care_plan_versions',
      users: results,
    });
  } catch (error) {
    console.error('Seed error:', error);
    return res.status(500).json({ error: 'Seed failed', details: (error as Error).message });
  }
}
