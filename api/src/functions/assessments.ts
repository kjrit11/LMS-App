import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getDb } from '../lib/db';
import { requireAuth } from '../lib/auth';

async function assessmentsHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  let user;
  try {
    user = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const sql = getDb();

  if (request.method === 'GET') {
    const patientId = request.query.get('patientId');
    try {
      const rows = patientId
        ? await sql`SELECT * FROM assessment_responses WHERE user_id = ${user.userId} AND patient_id = ${patientId} ORDER BY created_at DESC`
        : await sql`SELECT * FROM assessment_responses WHERE user_id = ${user.userId} ORDER BY created_at DESC`;
      return { status: 200, jsonBody: rows };
    } catch (error) {
      context.log('Get assessment responses error:', error);
      return { status: 500, jsonBody: { error: 'Failed to fetch assessment responses' } };
    }
  }

  if (request.method === 'POST') {
    let body: { patientId?: string; instrumentId?: string; data?: unknown };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return { status: 400, jsonBody: { error: 'Invalid JSON' } };
    }

    const { patientId, instrumentId, data } = body;
    if (!patientId || !instrumentId || !data) {
      return { status: 400, jsonBody: { error: 'patientId, instrumentId, and data are required' } };
    }
    try {
      const rows = await sql`
        INSERT INTO assessment_responses (user_id, patient_id, instrument_id, data)
        VALUES (${user.userId}, ${patientId}, ${instrumentId}, ${JSON.stringify(data)})
        RETURNING id
      `;
      return { status: 201, jsonBody: { success: true, id: rows[0].id } };
    } catch (error) {
      context.log('Create assessment response error:', error);
      return { status: 500, jsonBody: { error: 'Failed to save assessment response' } };
    }
  }

  return { status: 405, jsonBody: { error: 'Method not allowed' } };
}

app.http('assessments', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'assessments/responses',
  handler: assessmentsHandler,
});
