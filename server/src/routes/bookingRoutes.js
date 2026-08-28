import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
  approveBooking,
  rejectBooking,
  verifyPayment,
  rejectPayment,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Student-accessible endpoints
router.post('/', protect, authorize('student'), createBooking);
router.get('/my', protect, authorize('student'), getMyBookings);
router.get('/:id', protect, getBookingById);
router.patch('/:id/cancel', protect, authorize('student'), cancelBooking);

// Admin / Warden review and payment verification endpoints
router.get('/admin/all', protect, authorize('admin'), getAllBookings);
router.patch('/:id/approve', protect, authorize('admin', 'warden'), approveBooking);
router.patch('/:id/reject', protect, authorize('admin', 'warden'), rejectBooking);
router.patch('/:id/payment/verify', protect, authorize('admin', 'warden'), verifyPayment);
router.patch('/:id/payment/reject', protect, authorize('admin', 'warden'), rejectPayment);

export default router;
