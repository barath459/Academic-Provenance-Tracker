import express from 'express';
import { getProvenanceByStudent } from '../controllers/provenanceController.js';
import { protect } from '../middleware/auth.js';
import { allowRoles } from '../middleware/roleCheck.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/:studentId', protect, allowRoles('admin', 'management'), asyncHandler(getProvenanceByStudent));

export default router;
