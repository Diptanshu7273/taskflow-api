import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { DEMO_USER, seedDemoData } from './demoData.js';

const adminPassword = env.adminPassword ?? 'Admin1234';
await connectDB(env.mongoUri);
await seedDemoData({ reset: true, adminPassword });
console.log(`🌱 Seeded: ${DEMO_USER.email} / ${DEMO_USER.password}, admin@example.com / ${adminPassword}`);
await disconnectDB();
