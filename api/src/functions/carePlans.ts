import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getDb } from '../lib/db';
import { requireAuth } from '../lib/auth';

async function carePlansHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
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
        ? await sql`SELECT * FROM care_plans WHERE user_id = ${user.userId} AND patient_id = ${patientId} ORDER BY updated_at DESC`
        : await sql`SELECT * FROM care_plans WHERE user_id = ${user.userId} ORDER BY updated_at DESC`;
      return { status: 200, jsonBody: rows };
    } catch (error) {
      context.log('Get care plans error:', error);
      return { status: 500, jsonBody: { error: 'Failed to fetch care plans' } };
    }
  }

  if (request.method === 'POST') {
    let body: { id?: string; patientId?: string; data?: unknown };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return { status: 400, jsonBody: { error: 'Invalid JSON' } };
    }

    const { id, patientId, data } = body;
    if (!id || !patientId || !data) {
      return { status: 400, jsonBody: { error: 'id, patientId, and data are required' } };
    }
    try {
      await sql`
        INSERT INTO care_plans (id, user_id, patient_id, data)
        VALUES (${id}, ${user.userId}, ${patientId}, ${JSON.stringify(data)})
        ON CONFLICT (id) DO UPDATE SET
          data = ${JSON.stringify(data)},
          updated_at = NOW()
      `;
      return { status: 201, jsonBody: { success: true, id } };
    } catch (error) {
      context.log('Create care plan error:', error);
      return { status: 500, jsonBody: { error: 'Failed to create care plan' } };
    }
  }

  return { status: 405, jsonBody: { error: 'Method not allowed' } };
}

app.http('carePlans', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'care-plans',
  handler: carePlansHandler,
});
