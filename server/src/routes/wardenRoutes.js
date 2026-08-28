import { Router } from 'express';
import {
  getMyHostel,
  getMyRooms,
  updateRoomStatus,
  getMyStudents,
  getMyBookings,
} from '../controllers/wardenController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// All routes are strictly Warden-only
router.use(protect, authorize('warden'));

router.get('/hostel', getMyHostel);
router.get('/rooms', getMyRooms);
router.patch('/rooms/:id/status', updateRoomStatus);
router.get('/students', getMyStudents);
router.get('/bookings', getMyBookings);

export default router;
