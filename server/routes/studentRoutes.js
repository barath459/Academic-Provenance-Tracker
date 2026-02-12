import express from 'express';
import { body, validationResult } from 'express-validator';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController.js';
import { protect } from '../middleware/auth.js';
import { allowRoles } from '../middleware/roleCheck.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, errors.array().map((e) => e.msg).join(', ')));
  }
  next();
};

router.use(protect);

router.get('/', allowRoles('admin', 'staff', 'support', 'management'), asyncHandler(getStudents));
router.get('/:id', allowRoles('admin', 'staff', 'support', 'management'), asyncHandler(getStudentById));

router.post(
  '/',
  allowRoles('admin'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('rollNumber').trim().notEmpty().withMessage('Roll number is required'),
    body('department').trim().notEmpty().withMessage('Department is required'),
    body('semester').isInt({ min: 1, max: 10 }).withMessage('Semester must be 1-10'),
  ],
  validate,
  asyncHandler(createStudent)
);

router.put(
  '/:id',
  allowRoles('admin', 'staff'),
  [
    body('name').optional().trim().notEmpty(),
    body('rollNumber').optional().trim().notEmpty(),
    body('department').optional().trim().notEmpty(),
    body('semester').optional().isInt({ min: 1, max: 10 }),
    body('attendance').optional().isFloat({ min: 0, max: 100 }),
    body('internalMarks').optional().isFloat({ min: 0, max: 100 }),
  ],
  validate,
  asyncHandler(updateStudent)
);

router.delete('/:id', allowRoles('admin'), asyncHandler(deleteStudent));

export default router;
