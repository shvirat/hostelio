import Notification from '../models/Notification.js';

/**
 * Create a persistent notification for a user
 * @param {string|ObjectId} recipientId
 * @param {string} title
 * @param {string} message
 * @param {'booking'|'allocation'|'system'|'maintenance'} type
 * @param {string} link
 */
export const createNotification = async (recipientId, title, message, type = 'system', link = '') => {
  try {
    if (!recipientId) return;
    await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      link,
      read: false,
    });
  } catch (err) {
    console.error('Failed to create notification:', err.message);
  }
};
