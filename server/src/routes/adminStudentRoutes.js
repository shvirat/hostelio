import { Router } from 'express';
import {
  getAdminStudents,
  updateStudentStatus,
  createStudentByAdmin,
  updateStudentDetails,
  deleteStudent,
} from '../controllers/adminStudentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Strictly Admin-only authorization
router.use(protect, authorize('admin'));

router.get('/', getAdminStudents);
router.post('/', createStudentByAdmin);
router.patch('/:id/status', updateStudentStatus);
router.put('/:id', updateStudentDetails);
router.delete('/:id', deleteStudent);

export default router;
