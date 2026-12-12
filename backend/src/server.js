import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import equipmentRoutes from './routes/equipmentRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import userRoutes from './routes/userRoutes.js';
import damageRoutes from './routes/damageRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.locals.dbMode = 'mongodb';

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'LabPulse API',
      dbMode: app.locals.dbMode,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/equipment', equipmentRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/damage-logs', damageRoutes);

  // Serve built React frontend in unified production deployment when frontend/dist exists
  const frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (
    fs.existsSync(frontendDist) &&
    (process.env.SERVE_STATIC === 'true' || process.env.NODE_ENV === 'production')
  ) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  const PORT = process.env.PORT || 4000;
  const app = createApp();

  connectDB()
    .then(async (conn) => {
      app.locals.dbMode = conn.mode;
      app.listen(PORT, () => {
        console.log(
          `LabPulse backend running on http://localhost:${PORT} (DB mode: ${conn.mode})`
        );
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}
