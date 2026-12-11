import { describe, expect, it } from 'vitest';
import { Task } from '../src/models/Task.js';
import { User } from '../src/models/User.js';
import { seedDemoData } from '../src/utils/demoData.js';
import { api } from './helpers.js';

describe('Demo data', () => {
  it('seeds an empty database once and is a no-op afterwards', async () => {
    expect(await seedDemoData()).toBe(true);
    expect(await seedDemoData()).toBe(false);
    expect(await User.countDocuments()).toBe(1);
    expect(await Task.countDocuments()).toBe(4);
  });

  it('creates an admin only when a password is given', async () => {
    await seedDemoData({ adminPassword: 'Secret999' });
    expect(await User.countDocuments({ role: 'admin' })).toBe(1);
  });

  it('lets the demo user log in', async () => {
    await seedDemoData();
    const res = await api().post('/api/v1/auth/login').send({ email: 'demo@example.com', password: 'Demo1234' });
    expect(res.status).toBe(200);
  });
});

describe('Root route', () => {
  it('redirects browsers to the docs and returns JSON to API clients', async () => {
    const html = await api().get('/').set('Accept', 'text/html');
    expect(html.status).toBe(302);
    expect(html.headers.location).toBe('/api-docs');
    const json = await api().get('/').set('Accept', 'application/json');
    expect(json.body.docs).toBe('/api-docs');
  });
});
