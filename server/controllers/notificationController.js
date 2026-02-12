import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/notifications - List recent system notifications
 */
export const getNotifications = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const notifications = await Notification.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  res.status(200).json({ success: true, data: notifications });
});
