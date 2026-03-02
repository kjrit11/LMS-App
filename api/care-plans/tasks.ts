import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../_lib/db';
import { requireAuth } from '../_lib/auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  let user;
  try {
    user = requireAuth(req);
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const sql = getDb();

  if (req.method === 'GET') {
    const { carePlanId } = req.query;
    try {
      const rows = carePlanId
        ? await sql`SELECT * FROM care_plan_tasks WHERE user_id = ${user.userId} AND care_plan_id = ${String(carePlanId)} ORDER BY created_at DESC`
        : await sql`SELECT * FROM care_plan_tasks WHERE user_id = ${user.userId} ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    } catch (error) {
      console.error('Get tasks error:', error);
      return res.status(500).json({ error: 'Failed to fetch tasks' });
    }
  }

  if (req.method === 'POST') {
    const { id, carePlanId, data } = req.body;
    if (!id || !carePlanId || !data) {
      return res.status(400).json({ error: 'id, carePlanId, and data are required' });
    }
    try {
      await sql`
        INSERT INTO care_plan_tasks (id, care_plan_id, user_id, data)
        VALUES (${id}, ${carePlanId}, ${user.userId}, ${JSON.stringify(data)})
        ON CONFLICT (id) DO UPDATE SET
          data = ${JSON.stringify(data)},
          updated_at = NOW()
      `;
      return res.status(201).json({ success: true, id });
    } catch (error) {
      console.error('Create task error:', error);
      return res.status(500).json({ error: 'Failed to create task' });
    }
  }

  if (req.method === 'PUT') {
    const { id, data } = req.body;
    if (!id || !data) {
      return res.status(400).json({ error: 'id and data are required' });
    }
    try {
      // Merge partial updates into existing JSONB data using Postgres || operator
      await sql`
        UPDATE care_plan_tasks SET data = data || ${JSON.stringify(data)}::jsonb, updated_at = NOW()
        WHERE id = ${id} AND user_id = ${user.userId}
      `;
      return res.status(200).json({ success: true, id });
    } catch (error) {
      console.error('Update task error:', error);
      return res.status(500).json({ error: 'Failed to update task' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
