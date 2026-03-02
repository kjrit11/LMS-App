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
        ? await sql`SELECT * FROM assessment_responses WHERE user_id = ${user.userId} AND patient_id = ${String(patientId)} ORDER BY created_at DESC`
        : await sql`SELECT * FROM assessment_responses WHERE user_id = ${user.userId} ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    } catch (error) {
      console.error('Get assessment responses error:', error);
      return res.status(500).json({ error: 'Failed to fetch assessment responses' });
    }
  }

  if (req.method === 'POST') {
    const { patientId, instrumentId, data } = req.body;
    if (!patientId || !instrumentId || !data) {
      return res.status(400).json({ error: 'patientId, instrumentId, and data are required' });
    }
    try {
      const rows = await sql`
        INSERT INTO assessment_responses (user_id, patient_id, instrument_id, data)
        VALUES (${user.userId}, ${patientId}, ${instrumentId}, ${JSON.stringify(data)})
        RETURNING id
      `;
      return res.status(201).json({ success: true, id: rows[0].id });
    } catch (error) {
      console.error('Create assessment response error:', error);
      return res.status(500).json({ error: 'Failed to save assessment response' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
