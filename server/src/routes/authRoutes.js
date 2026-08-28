import { Router } from 'express';
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  changePassword,
  getStudents,
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

const authRateLimiter = createRateLimiter(20, 15 * 60 * 1000); // 20 requests per 15 mins

// Public routes
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password/:token', authRateLimiter, resetPassword);

// Protected routes (Any authenticated user)
router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.post('/change-password', protect, changePassword);

// Admin-only routes
router.get('/students', protect, authorize('admin'), getStudents);

export default router;
