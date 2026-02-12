import express from 'express';
import {
  getAttendanceSummary,
  getCGPASummary,
  getDepartmentAnalytics,
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { allowRoles } from '../middleware/roleCheck.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.use(protect);
router.use(allowRoles('admin', 'staff', 'support', 'management'));

router.get('/attendance', asyncHandler(getAttendanceSummary));
router.get('/cgpa', asyncHandler(getCGPASummary));
router.get('/department', asyncHandler(getDepartmentAnalytics));

export default router;
