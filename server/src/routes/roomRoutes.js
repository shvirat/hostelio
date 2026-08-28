import { Router } from 'express';
import {
  getRooms,
  getRoomById,
  getHostelRooms,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomOccupants,
} from '../controllers/roomController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Public / Gender-scoped student routes
router.get('/', optionalAuth, getRooms);
router.get('/:id', optionalAuth, getRoomById);
router.get('/hostel/:hostelId', optionalAuth, getHostelRooms);

// Admin & Warden route for inspecting live room occupants
router.get('/:id/occupants', protect, authorize('admin', 'warden'), getRoomOccupants);

// Admin-only management routes
router.post('/', protect, authorize('admin'), createRoom);
router.patch('/:id', protect, authorize('admin'), updateRoom);
router.delete('/:id', protect, authorize('admin'), deleteRoom);

export default router;
