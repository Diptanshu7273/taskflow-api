import { Task } from '../models/Task.js';
import { User } from '../models/User.js';

export const DEMO_USER = { name: 'Demo User', email: 'demo@example.com', password: 'Demo1234' };

/**
 * Inserts a demo user (and an admin, if adminPassword is given) with sample tasks.
 * With reset=false it does nothing when users already exist, so it is safe on every boot.
 */
export const seedDemoData = async ({ reset = false, adminPassword } = {}) => {
  if (reset) await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
  else if (await User.estimatedDocumentCount()) return false;

  const demo = await User.create(DEMO_USER);
  const tasks = [
    { title: 'Design database schema', status: 'done', priority: 'high', tags: ['backend'], owner: demo._id },
    { title: 'Write API documentation', status: 'in_progress', priority: 'medium', tags: ['docs'], owner: demo._id },
    { title: 'Set up CI pipeline', status: 'todo', priority: 'high', tags: ['devops'], dueDate: new Date(Date.now() + 7 * 864e5), owner: demo._id },
    { title: 'Add Stripe payments', status: 'todo', priority: 'medium', tags: ['backend', 'payments'], owner: demo._id },
  ];

  if (adminPassword) {
    const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: adminPassword, role: 'admin' });
    tasks.push({ title: 'Review pull requests', status: 'todo', priority: 'low', owner: admin._id });
  }

  await Task.create(tasks);
  return true;
};
