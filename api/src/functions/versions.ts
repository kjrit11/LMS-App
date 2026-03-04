import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getDb } from '../lib/db';
import { requireAuth } from '../lib/auth';

async function versionsHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  let user;
  try {
    user = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const sql = getDb();

  if (request.method === 'GET') {
    const planId = request.query.get('planId');
    try {
      const rows = planId
        ? await sql`SELECT * FROM care_plan_versions WHERE user_id = ${user.userId} AND care_plan_id = ${planId} ORDER BY created_at DESC`
        : await sql`SELECT * FROM care_plan_versions WHERE user_id = ${user.userId} ORDER BY created_at DESC`;
      return { status: 200, jsonBody: rows };
    } catch (error) {
      context.log('Get versions error:', error);
      return { status: 500, jsonBody: { error: 'Failed to fetch versions' } };
    }
  }

  if (request.method === 'POST') {
    let body: { carePlanId?: string; data?: unknown };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return { status: 400, jsonBody: { error: 'Invalid JSON' } };
    }

    const { carePlanId, data } = body;
    if (!carePlanId || !data) {
      return { status: 400, jsonBody: { error: 'carePlanId and data are required' } };
    }
    try {
      const rows = await sql`
        INSERT INTO care_plan_versions (care_plan_id, user_id, data)
        VALUES (${carePlanId}, ${user.userId}, ${JSON.stringify(data)})
        RETURNING id
      `;
      return { status: 201, jsonBody: { success: true, id: rows[0].id } };
    } catch (error) {
      context.log('Create version error:', error);
      return { status: 500, jsonBody: { error: 'Failed to save version' } };
    }
  }

  return { status: 405, jsonBody: { error: 'Method not allowed' } };
}

app.http('versions', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'versions',
  handler: versionsHandler,
});
