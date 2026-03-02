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
    const { planId } = req.query;
    try {
      const rows = planId
        ? await sql`SELECT * FROM care_plan_versions WHERE user_id = ${user.userId} AND care_plan_id = ${String(planId)} ORDER BY created_at DESC`
        : await sql`SELECT * FROM care_plan_versions WHERE user_id = ${user.userId} ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    } catch (error) {
      console.error('Get versions error:', error);
      return res.status(500).json({ error: 'Failed to fetch versions' });
    }
  }

  if (req.method === 'POST') {
    const { carePlanId, data } = req.body;
    if (!carePlanId || !data) {
      return res.status(400).json({ error: 'carePlanId and data are required' });
    }
    try {
      const rows = await sql`
        INSERT INTO care_plan_versions (care_plan_id, user_id, data)
        VALUES (${carePlanId}, ${user.userId}, ${JSON.stringify(data)})
        RETURNING id
      `;
      return res.status(201).json({ success: true, id: rows[0].id });
    } catch (error) {
      console.error('Create version error:', error);
      return res.status(500).json({ error: 'Failed to save version' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
