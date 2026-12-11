import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';

await connectDB(env.mongoUri);
await Promise.all([User.deleteMany({}), Task.deleteMany({})]);

const [admin, demo] = await User.create([
  { name: 'Admin', email: 'admin@example.com', password: 'Admin1234', role: 'admin' },
  { name: 'Demo User', email: 'demo@example.com', password: 'Demo1234' },
]);

await Task.create([
  { title: 'Design database schema', status: 'done', priority: 'high', tags: ['backend'], owner: demo._id },
  { title: 'Write API documentation', status: 'in_progress', priority: 'medium', tags: ['docs'], owner: demo._id },
  { title: 'Set up CI pipeline', status: 'todo', priority: 'high', tags: ['devops'], dueDate: new Date(Date.now() + 7 * 864e5), owner: demo._id },
  { title: 'Review pull requests', status: 'todo', priority: 'low', owner: admin._id },
]);

console.log('🌱 Seeded: admin@example.com / Admin1234, demo@example.com / Demo1234');
await disconnectDB();
