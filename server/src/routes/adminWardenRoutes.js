import { Router } from 'express';
import {
  getWardens,
  createWarden,
  updateWarden,
  updateWardenAssignment,
  deactivateWarden,
  activateWarden,
  deleteWarden,
} from '../controllers/adminWardenController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Strictly Admin-only authorization
router.use(protect, authorize('admin'));

router.get('/', getWardens);
router.post('/', createWarden);
router.patch('/:id', updateWarden);
router.patch('/:id/assignment', updateWardenAssignment);
router.patch('/:id/deactivate', deactivateWarden);
router.patch('/:id/activate', activateWarden);
router.delete('/:id', deleteWarden);

export default router;
