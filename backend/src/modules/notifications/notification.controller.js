
import {
  getNotificationsByUserId,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "./notification.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

// Helper pencatatan aktivitas
const logNotificationActivity = async (
  userId,
  action,
  description
) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error(
      "Gagal mencatat aktivitas notifikasi:",
      error.message
    );
  }
};

// ==========================================
// GET NOTIFICATIONS
// ==========================================
export const getMyNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const limit = Math.min(
      Math.max(Number(req.query.limit) || 20, 1),
      100
    );

    const offset = Math.max(
      Number(req.query.offset) || 0,
      0
    );

    const [notifications, unreadCount] = await Promise.all([
      getNotificationsByUserId(userId, limit, offset),
      getUnreadNotificationCount(userId),
    ]);

    res.status(200).json({
      success: true,
      message: "Notifikasi berhasil diambil",
      data: {
        notifications,
        unread_count: unreadCount,
        pagination: {
          limit,
          offset,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================
export const readNotification = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const notification = await markNotificationAsRead(
      id,
      userId
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notifikasi tidak ditemukan",
      });
    }

    await logNotificationActivity(
      userId,
      "READ_NOTIFICATION",
      `Pengguna menandai notifikasi ID ${id} sebagai sudah dibaca.`
    );

    res.status(200).json({
      success: true,
      message: "Notifikasi berhasil ditandai sebagai dibaca",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================
export const readAllNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const total = await markAllNotificationsAsRead(userId);

    if (total > 0) {
      await logNotificationActivity(
        userId,
        "READ_ALL_NOTIFICATIONS",
        `Pengguna menandai ${total} notifikasi sebagai sudah dibaca.`
      );
    }

    res.status(200).json({
      success: true,
      message: "Seluruh notifikasi berhasil ditandai sebagai dibaca",
      data: {
        updated_count: total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE ONE NOTIFICATION
// ==========================================
export const removeNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await deleteNotification(
      id,
      userId
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notifikasi tidak ditemukan",
      });
    }

    await logNotificationActivity(
      userId,
      "DELETE_NOTIFICATION",
      `Pengguna menghapus notifikasi ID ${id}.`
    );

    res.status(200).json({
      success: true,
      message: "Notifikasi berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE ALL NOTIFICATIONS
// ==========================================
export const removeAllNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const total = await deleteAllNotifications(userId);

    if (total > 0) {
      await logNotificationActivity(
        userId,
        "DELETE_ALL_NOTIFICATIONS",
        `Pengguna menghapus seluruh ${total} notifikasi.`
      );
    }

    res.status(200).json({
      success: true,
      message: "Seluruh notifikasi berhasil dihapus",
      data: {
        deleted_count: total,
      },
    });
  } catch (error) {
    next(error);
  }
};
