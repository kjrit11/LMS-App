import { neon } from '@neondatabase/serverless';

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(databaseUrl);
}

export async function runMigration() {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      email         VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      display_name  VARCHAR(100) NOT NULL,
      role          VARCHAR(50) DEFAULT 'user',
      created_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS care_plans (
      id            VARCHAR(100) PRIMARY KEY,
      user_id       INTEGER REFERENCES users(id),
      patient_id    VARCHAR(50) NOT NULL,
      data          JSONB NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW(),
      updated_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS care_plan_goals (
      id            VARCHAR(100) PRIMARY KEY,
      care_plan_id  VARCHAR(100) REFERENCES care_plans(id) ON DELETE CASCADE,
      user_id       INTEGER REFERENCES users(id),
      data          JSONB NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW(),
      updated_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS care_plan_tasks (
      id            VARCHAR(100) PRIMARY KEY,
      care_plan_id  VARCHAR(100) REFERENCES care_plans(id) ON DELETE CASCADE,
      user_id       INTEGER REFERENCES users(id),
      data          JSONB NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW(),
      updated_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS assessment_responses (
      id            SERIAL PRIMARY KEY,
      user_id       INTEGER REFERENCES users(id),
      patient_id    VARCHAR(50) NOT NULL,
      instrument_id VARCHAR(100) NOT NULL,
      data          JSONB NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS care_plan_versions (
      id            SERIAL PRIMARY KEY,
      care_plan_id  VARCHAR(100) NOT NULL,
      user_id       INTEGER REFERENCES users(id),
      data          JSONB NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Create indexes (IF NOT EXISTS is implicit for CREATE INDEX with a check)
  await sql`CREATE INDEX IF NOT EXISTS idx_care_plans_patient ON care_plans(patient_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_care_plans_user ON care_plans(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_goals_plan ON care_plan_goals(care_plan_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_tasks_plan ON care_plan_tasks(care_plan_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_responses_patient ON assessment_responses(patient_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_versions_plan ON care_plan_versions(care_plan_id)`;
}
