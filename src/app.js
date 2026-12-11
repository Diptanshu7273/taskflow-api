import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { openapiSpec } from './docs/openapi.js';
import { errorHandler, notFound } from './middleware/error.js';

export const createApp = () => {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '100kb' }));
  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: env.isTest ? 10_000 : 300, standardHeaders: 'draft-7', legacyHeaders: false }));

  // Browsers land on the interactive docs; API clients get a JSON summary.
  app.get('/', (req, res) =>
    req.accepts(['json', 'html']) === 'html'
      ? res.redirect('/api-docs')
      : res.json({ name: 'TaskFlow API', version: '1.0.0', docs: '/api-docs', health: '/api/v1/health' }),
  );
  app.get('/api-docs.json', (_req, res) => res.json(openapiSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiSpec, { customSiteTitle: 'TaskFlow API Docs' }));
  app.use('/api/v1', routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
