import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import apiRoutes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { testConnection } from './config/db.js';

const app = express();

// Trust reverse-proxy headers (Nginx, Render, Railway, Cloudflare) for accurate rate-limiting & HTTPS detection
app.set('trust proxy', 1);

// Security and utility middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
const configuredOrigins = [
  ...(process.env.CORS_ORIGIN || '').split(','),
  process.env.FRONTEND_URL || '',
]
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const defaultDevOrigins =
  process.env.NODE_ENV !== 'production'
    ? [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
        'http://127.0.0.1:5175',
      ]
    : [];

const allowedOrigins = new Set([
  ...defaultDevOrigins,
  ...(configuredOrigins.length > 0 ? configuredOrigins : ['http://localhost:5173']),
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, origin || true);
    }
    return callback(null, false);
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Root API status route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CareerPilot AI Backend API is running',
    health: '/api/health',
    frontend: process.env.CORS_ORIGIN || 'http://localhost:5173',
  });
});

// Direct health route for Phase 1 backward compatibility
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CareerPilot API is running',
  });
});

// Mount modular API routes
app.use('/api', apiLimiter, apiRoutes);

// 404 Handler for undefined routes
app.use(notFoundHandler);

// Centralized Global Error Handler
app.use(errorHandler);

// Perform async database connection test on initialization
testConnection().catch(() => {});

export default app;
