import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';

export const app = createApp();
export const api = () => request(app);

let counter = 0;
export const createUser = async ({ role = 'user' } = {}) => {
  counter += 1;
  const creds = { name: `User ${counter}`, email: `user${counter}@test.com`, password: 'Password1' };
  const res = await api().post('/api/v1/auth/register').send(creds);
  if (role !== 'user') await User.updateOne({ email: creds.email }, { role });
  const login = await api().post('/api/v1/auth/login').send({ email: creds.email, password: creds.password });
  return { ...creds, id: res.body.data.user._id, token: login.body.data.token };
};
