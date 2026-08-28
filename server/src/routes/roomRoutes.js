import { Router } from 'express';
import {
  getRooms,
  getRoomById,
  getHostelRooms,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomOccupants,
  bulkGenerateRooms,
  bulkUpdateRooms,
  bulkDeleteRooms,
} from '../controllers/roomController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Public / Gender-scoped student routes
router.get('/', optionalAuth, getRooms);
router.get('/:id', optionalAuth, getRoomById);
router.get('/hostel/:hostelId', optionalAuth, getHostelRooms);

// Admin & Warden route for inspecting live room occupants
router.get('/:id/occupants', protect, authorize('admin', 'warden'), getRoomOccupants);

// Admin bulk operations
router.post('/bulk-generate', protect, authorize('admin'), bulkGenerateRooms);
router.patch('/bulk-update', protect, authorize('admin'), bulkUpdateRooms);
router.post('/bulk-delete', protect, authorize('admin'), bulkDeleteRooms);

// Admin single-room CRUD routes
router.post('/', protect, authorize('admin'), createRoom);
router.patch('/:id', protect, authorize('admin'), updateRoom);
router.delete('/:id', protect, authorize('admin'), deleteRoom);

export default router;
