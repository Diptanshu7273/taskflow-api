import { describe, expect, it } from 'vitest';
import { api, createUser } from './helpers.js';

describe('Auth', () => {
  it('registers a user and never returns the password', async () => {
    const res = await api().post('/api/v1/auth/register').send({ name: 'Jane', email: 'Jane@Example.com', password: 'Secret123' });
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('jane@example.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects invalid payloads with field-level details', async () => {
    const res = await api().post('/api/v1/auth/register').send({ name: 'J', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects duplicate emails', async () => {
    const user = await createUser();
    const res = await api().post('/api/v1/auth/register').send({ name: 'Dup', email: user.email, password: 'Secret123' });
    expect(res.status).toBe(409);
  });

  it('logs in with valid credentials and rejects bad ones', async () => {
    const user = await createUser();
    const ok = await api().post('/api/v1/auth/login').send({ email: user.email, password: user.password });
    expect(ok.status).toBe(200);
    const bad = await api().post('/api/v1/auth/login').send({ email: user.email, password: 'Wrong1234' });
    expect(bad.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const user = await createUser();
    const res = await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${user.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(user.email);
  });

  it('rejects missing and invalid tokens', async () => {
    expect((await api().get('/api/v1/auth/me')).status).toBe(401);
    expect((await api().get('/api/v1/auth/me').set('Authorization', 'Bearer garbage')).status).toBe(401);
  });
});
