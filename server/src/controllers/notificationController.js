import Notification from '../models/Notification.js';
import { ApiResponse } from '../utils/ApiResponse.js';

/**
 * @desc    Get current user's notifications
 * @route   GET /api/notifications
 * @access  Private (All authenticated users)
 */
export const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      read: false,
    });

    return res.status(200).json(
      ApiResponse.success('Notifications retrieved', {
        count: notifications.length,
        unreadCount,
        notifications,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark a single notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private (All authenticated users)
 */
export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json(ApiResponse.error('Notification not found', null));
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json(
      ApiResponse.success('Notification marked as read', {
        notification,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all user notifications as read
 * @route   PATCH /api/notifications/read-all
 * @access  Private (All authenticated users)
 */
export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json(
      ApiResponse.success('All notifications marked as read', null)
    );
  } catch (error) {
    next(error);
  }
};
