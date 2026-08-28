import { Router } from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  getStudents,
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes (Any authenticated user)
router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.post('/change-password', protect, changePassword);

// Admin-only routes
router.get('/students', protect, authorize('admin'), getStudents);

export default router;
