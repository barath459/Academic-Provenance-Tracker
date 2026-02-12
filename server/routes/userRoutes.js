import express from 'express';
import { body, validationResult } from 'express-validator';
import { createUser, getUsers } from '../controllers/userController.js';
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
router.use(allowRoles('admin'));

router.get('/', asyncHandler(getUsers));
router.post(
  '/create',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'staff', 'support', 'management']).withMessage('Valid role is required'),
  ],
  validate,
  asyncHandler(createUser)
);

export default router;
