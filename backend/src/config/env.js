import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET;
const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

if (nodeEnv === 'production') {
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('SECURITY FATAL: JWT_SECRET must be set to at least 32 characters in production.');
  }
  if (!jwtRefreshSecret || jwtRefreshSecret.length < 32) {
    throw new Error('SECURITY FATAL: JWT_REFRESH_SECRET must be set to at least 32 characters in production.');
  }
}

export const config = {
  env: nodeEnv,
  port: parseInt(process.env.PORT, 10) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  jwt: {
    secret: jwtSecret || 'careerpilot_super_secret_jwt_access_token_key_2026',
    refreshSecret: jwtRefreshSecret || 'careerpilot_super_secret_jwt_refresh_token_key_2026',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  db: {
    connectionString: process.env.DATABASE_URL || null,
    ssl:
      process.env.DB_SSL === 'true' ||
      (process.env.DATABASE_URL ? process.env.DATABASE_URL.includes('sslmode=require') : false),
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'secret',
    database: process.env.DB_NAME || 'careerpilot',
    max: parseInt(process.env.DB_POOL_MAX, 10) || 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis:
      parseInt(process.env.DB_CONNECT_TIMEOUT_MS, 10) || (nodeEnv === 'test' ? 2000 : 12000),
  },
};
