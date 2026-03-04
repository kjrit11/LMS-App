import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import { getDb } from '../lib/db';
import { requireAuth } from '../lib/auth';

async function carePlanTasksHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  let user;
  try {
    user = requireAuth(request);
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized' } };
  }

  const sql = getDb();

  if (request.method === 'GET') {
    const carePlanId = request.query.get('carePlanId');
    try {
      const rows = carePlanId
        ? await sql`SELECT * FROM care_plan_tasks WHERE user_id = ${user.userId} AND care_plan_id = ${carePlanId} ORDER BY created_at DESC`
        : await sql`SELECT * FROM care_plan_tasks WHERE user_id = ${user.userId} ORDER BY created_at DESC`;
      return { status: 200, jsonBody: rows };
    } catch (error) {
      context.log('Get tasks error:', error);
      return { status: 500, jsonBody: { error: 'Failed to fetch tasks' } };
    }
  }

  if (request.method === 'POST') {
    let body: { id?: string; carePlanId?: string; data?: unknown };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return { status: 400, jsonBody: { error: 'Invalid JSON' } };
    }

    const { id, carePlanId, data } = body;
    if (!id || !carePlanId || !data) {
      return { status: 400, jsonBody: { error: 'id, carePlanId, and data are required' } };
    }
    try {
      await sql`
        INSERT INTO care_plan_tasks (id, care_plan_id, user_id, data)
        VALUES (${id}, ${carePlanId}, ${user.userId}, ${JSON.stringify(data)})
        ON CONFLICT (id) DO UPDATE SET
          data = ${JSON.stringify(data)},
          updated_at = NOW()
      `;
      return { status: 201, jsonBody: { success: true, id } };
    } catch (error) {
      context.log('Create task error:', error);
      return { status: 500, jsonBody: { error: 'Failed to create task' } };
    }
  }

  if (request.method === 'PUT') {
    let body: { id?: string; data?: unknown };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return { status: 400, jsonBody: { error: 'Invalid JSON' } };
    }

    const { id, data } = body;
    if (!id || !data) {
      return { status: 400, jsonBody: { error: 'id and data are required' } };
    }
    try {
      await sql`
        UPDATE care_plan_tasks SET data = data || ${JSON.stringify(data)}::jsonb, updated_at = NOW()
        WHERE id = ${id} AND user_id = ${user.userId}
      `;
      return { status: 200, jsonBody: { success: true, id } };
    } catch (error) {
      context.log('Update task error:', error);
      return { status: 500, jsonBody: { error: 'Failed to update task' } };
    }
  }

  return { status: 405, jsonBody: { error: 'Method not allowed' } };
}

app.http('carePlanTasks', {
  methods: ['GET', 'POST', 'PUT'],
  authLevel: 'anonymous',
  route: 'care-plans/tasks',
  handler: carePlanTasksHandler,
});
