import { Router } from 'express';
import { getAdminAnalytics, getWardenAnalytics } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/admin', protect, authorize('admin'), getAdminAnalytics);
router.get('/warden', protect, authorize('warden'), getWardenAnalytics);

export default router;
