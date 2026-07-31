const { Notification } = require('../models');
const { emitToUser } = require('../sockets');

/**
 * Creates a notification row and pushes it live to the target user's socket
 * room. This is the ONLY place that should create notifications - both the
 * assignment flow and the background job call through here, so "saved in DB"
 * and "delivered live" can never drift apart.
 */
async function createAndDeliver({ userId, type = 'SYSTEM', message, metadata = null }) {
  const notification = await Notification.create({ userId, type, message, metadata });

  emitToUser(userId, 'notification:new', {
    id: notification.id,
    type: notification.type,
    message: notification.message,
    metadata: notification.metadata,
    isRead: notification.isRead,
    createdAt: notification.createdAt,
  });

  return notification;
}

async function listForUser(userId, { unreadOnly = false } = {}) {
  const where = { userId };
  if (unreadOnly) where.isRead = false;

  return Notification.findAll({ where, order: [['createdAt', 'DESC']] });
}

async function unreadCount(userId) {
  return Notification.count({ where: { userId, isRead: false } });
}

async function markAsRead(userId, notificationId) {
  const notification = await Notification.findOne({ where: { id: notificationId, userId } });
  if (!notification) {
    const err = new Error('Notification not found');
    err.status = 404;
    throw err;
  }
  notification.isRead = true;
  await notification.save();
  return notification;
}

async function markAllAsRead(userId) {
  await Notification.update({ isRead: true }, { where: { userId, isRead: false } });
}

module.exports = { createAndDeliver, listForUser, unreadCount, markAsRead, markAllAsRead };
