const required = (key, fallback) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) throw new Error(`Missing required env var: ${key}`);
  return value;
};

// Tolerate common copy-paste mistakes in hosting dashboards:
// surrounding whitespace/newlines, wrapping quotes, or a pasted "MONGO_URI=" prefix.
export const cleanMongoUri = (raw) => {
  if (raw === undefined) return undefined;
  let uri = String(raw).trim().replace(/^MONGO_URI\s*=\s*/i, '').trim();
  uri = uri.replace(/^(['"`])(.*)\1$/s, '$2').trim();
  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    // Never log the full value (it contains a password): only a short, escaped prefix.
    throw new Error(
      `MONGO_URI must start with "mongodb+srv://" or "mongodb://" but starts with ${JSON.stringify(uri.slice(0, 12))} (length ${uri.length}). Re-paste it without extra characters.`,
    );
  }
  return uri;
};

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT ?? 3000),
  mongoUri: cleanMongoUri(required('MONGO_URI', nodeEnv === 'production' ? undefined : 'mongodb://127.0.0.1:27017/taskflow')),
  jwtSecret: required('JWT_SECRET', nodeEnv === 'production' ? undefined : 'dev-only-secret-change-me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  seedDemo: process.env.SEED_DEMO === 'true',
  adminPassword: process.env.ADMIN_PASSWORD || undefined,
};
