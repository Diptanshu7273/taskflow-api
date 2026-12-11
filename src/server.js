import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

const start = async () => {
  await connectDB(env.mongoUri);
  console.log('✅ MongoDB connected');

  const server = createApp().listen(env.port, () => {
    console.log(`🚀 TaskFlow API running on http://localhost:${env.port}`);
    console.log(`📚 Swagger docs at http://localhost:${env.port}/api-docs`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((err) => {
  console.error('❌ Failed to start server:', err.message);
  process.exit(1);
});
