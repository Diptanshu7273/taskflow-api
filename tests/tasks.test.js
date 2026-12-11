import { beforeEach, describe, expect, it } from 'vitest';
import { api, createUser } from './helpers.js';

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('Tasks', () => {
  let user;
  beforeEach(async () => {
    user = await createUser();
  });

  const create = (body, token = user.token) => api().post('/api/v1/tasks').set(auth(token)).send(body);

  it('creates a task with defaults', async () => {
    const res = await create({ title: 'Write tests' });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ title: 'Write tests', status: 'todo', priority: 'medium', owner: user.id });
  });

  it('validates the body', async () => {
    const res = await create({ title: '', priority: 'urgent' });
    expect(res.status).toBe(400);
  });

  it('lists with pagination, filtering and sorting', async () => {
    await create({ title: 'A', priority: 'high', status: 'done' });
    await create({ title: 'B', priority: 'low' });
    await create({ title: 'C', priority: 'high' });

    const page = await api().get('/api/v1/tasks?limit=2&page=1&sort=title').set(auth(user.token));
    expect(page.body.data.map((t) => t.title)).toEqual(['A', 'B']);
    expect(page.body.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });

    const high = await api().get('/api/v1/tasks?priority=high&status=todo').set(auth(user.token));
    expect(high.body.data.map((t) => t.title)).toEqual(['C']);
  });

  it('supports full-text search', async () => {
    await create({ title: 'Deploy to production' });
    await create({ title: 'Buy groceries' });
    const res = await api().get('/api/v1/tasks?search=deploy').set(auth(user.token));
    expect(res.body.data).toHaveLength(1);
  });

  it('gets, updates and deletes a task', async () => {
    const { body } = await create({ title: 'Original' });
    const id = body.data._id;

    expect((await api().get(`/api/v1/tasks/${id}`).set(auth(user.token))).body.data.title).toBe('Original');

    const updated = await api().patch(`/api/v1/tasks/${id}`).set(auth(user.token)).send({ status: 'done' });
    expect(updated.body.data.status).toBe('done');

    expect((await api().delete(`/api/v1/tasks/${id}`).set(auth(user.token))).status).toBe(204);
    expect((await api().get(`/api/v1/tasks/${id}`).set(auth(user.token))).status).toBe(404);
  });

  it("prevents users from accessing other users' tasks", async () => {
    const other = await createUser();
    const { body } = await create({ title: 'Private' }, other.token);
    const res = await api().get(`/api/v1/tasks/${body.data._id}`).set(auth(user.token));
    expect(res.status).toBe(404);
  });

  it('lets admins see every task', async () => {
    const admin = await createUser({ role: 'admin' });
    await create({ title: 'User task' });
    const res = await api().get('/api/v1/tasks').set(auth(admin.token));
    expect(res.body.meta.total).toBe(1);
  });

  it('returns 400 for malformed ids', async () => {
    const res = await api().get('/api/v1/tasks/not-an-id').set(auth(user.token));
    expect(res.status).toBe(400);
  });

  it('returns stats grouped by status', async () => {
    await create({ title: 'A', status: 'done' });
    await create({ title: 'B' });
    const res = await api().get('/api/v1/tasks/stats').set(auth(user.token));
    expect(res.body.data).toEqual({ total: 2, byStatus: { todo: 1, in_progress: 0, done: 1 } });
  });
});

describe('Users (admin)', () => {
  it('is forbidden for regular users and allowed for admins', async () => {
    const user = await createUser();
    const admin = await createUser({ role: 'admin' });
    expect((await api().get('/api/v1/users').set(auth(user.token))).status).toBe(403);
    const res = await api().get('/api/v1/users').set(auth(admin.token));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
  });
});

describe('General', () => {
  it('returns 404 JSON for unknown routes', async () => {
    const res = await api().get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('serves the OpenAPI spec', async () => {
    const res = await api().get('/api-docs.json');
    expect(res.body.openapi).toBe('3.0.3');
  });
});
