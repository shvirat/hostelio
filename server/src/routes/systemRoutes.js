import { Router } from 'express';
import {
  getBookingSession,
  startBookingSession,
  stopBookingSession,
} from '../controllers/systemSettingController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Public / Protected view of session status
router.get('/booking-session', optionalAuth, getBookingSession);

// Admin-exclusive session mutation controls
router.post('/booking-session/start', protect, authorize('admin'), startBookingSession);
router.post('/booking-session/stop', protect, authorize('admin'), stopBookingSession);

export default router;
