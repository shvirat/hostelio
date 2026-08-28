import { Router } from 'express';
import mongoose from 'mongoose';
import { ApiResponse } from '../utils/ApiResponse.js';
import authRoutes from './authRoutes.js';
import hostelRoutes from './hostelRoutes.js';
import roomRoutes from './roomRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import wardenRoutes from './wardenRoutes.js';
import adminWardenRoutes from './adminWardenRoutes.js';
import adminStudentRoutes from './adminStudentRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import systemRoutes from './systemRoutes.js';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  const dbStatusMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting',
  };

  const dbState = mongoose.connection.readyState;
  const isDbHealthy = dbState === 1;

  res.status(200).json(
    ApiResponse.success('Hostelio API is running smoothly', {
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatusMap[dbState] || 'Unknown',
        connected: isDbHealthy,
        host: isDbHealthy ? mongoose.connection.host : null,
      },
    })
  );
});

// Mounted API routes
router.use('/auth', authRoutes);
router.use('/hostels', hostelRoutes);
router.use('/rooms', roomRoutes);
router.use('/bookings', bookingRoutes);
router.use('/warden', wardenRoutes);
router.use('/admin/wardens', adminWardenRoutes);
router.use('/admin/students', adminStudentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/system', systemRoutes);

export default router;
