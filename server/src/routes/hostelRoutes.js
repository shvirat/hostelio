import { Router } from 'express';
import {
  getHostels,
  getHostelById,
  createHostel,
  updateHostel,
  deleteHostel,
} from '../controllers/hostelController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Public / Protected with Optional Token for Gender Scoping
router.get('/', optionalAuth, getHostels);
router.get('/:id', optionalAuth, getHostelById);

// Admin-only routes
router.post('/', protect, authorize('admin'), createHostel);
router.patch('/:id', protect, authorize('admin'), updateHostel);
router.delete('/:id', protect, authorize('admin'), deleteHostel);

export default router;
