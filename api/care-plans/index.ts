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
    const { patientId } = req.query;
    try {
      const rows = patientId
        ? await sql`SELECT * FROM care_plans WHERE user_id = ${user.userId} AND patient_id = ${String(patientId)} ORDER BY updated_at DESC`
        : await sql`SELECT * FROM care_plans WHERE user_id = ${user.userId} ORDER BY updated_at DESC`;
      return res.status(200).json(rows);
    } catch (error) {
      console.error('Get care plans error:', error);
      return res.status(500).json({ error: 'Failed to fetch care plans' });
    }
  }

  if (req.method === 'POST') {
    const { id, patientId, data } = req.body;
    if (!id || !patientId || !data) {
      return res.status(400).json({ error: 'id, patientId, and data are required' });
    }
    try {
      await sql`
        INSERT INTO care_plans (id, user_id, patient_id, data)
        VALUES (${id}, ${user.userId}, ${patientId}, ${JSON.stringify(data)})
        ON CONFLICT (id) DO UPDATE SET
          data = ${JSON.stringify(data)},
          updated_at = NOW()
      `;
      return res.status(201).json({ success: true, id });
    } catch (error) {
      console.error('Create care plan error:', error);
      return res.status(500).json({ error: 'Failed to create care plan' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
