
import pool from "../../config/database.js";

// ==========================================
// NOTIFICATION SERVICE
// ==========================================

// Mengambil seluruh notifikasi milik pengguna
export const getNotificationsByUserId = async (
  userId,
  limit = 20,
  offset = 0
) => {
  const result = await pool.query(
    `SELECT
      id,
      type,
      title,
      message,
      link,
      reference_type,
      reference_id,
      is_read,
      created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

// Menghitung notifikasi belum dibaca
export const getUnreadNotificationCount = async (userId) => {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM notifications
     WHERE user_id = $1
       AND is_read = FALSE`,
    [userId]
  );

  return result.rows[0].total;
};

// Membuat notifikasi untuk satu pengguna
export const createNotification = async (data) => {
  const {
    user_id,
    type,
    title,
    message,
    link = null,
    reference_type = null,
    reference_id = null,
  } = data;

  const result = await pool.query(
    `INSERT INTO notifications (
      user_id,
      type,
      title,
      message,
      link,
      reference_type,
      reference_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (
      user_id,
      type,
      reference_type,
      reference_id
    )
    WHERE reference_type IS NOT NULL
      AND reference_id IS NOT NULL
    DO NOTHING
    RETURNING *`,
    [
      user_id,
      type,
      title,
      message,
      link,
      reference_type,
      reference_id,
    ]
  );

  return result.rows[0] || null;
};

// Menandai satu notifikasi sebagai dibaca
export const markNotificationAsRead = async (
  notificationId,
  userId
) => {
  const result = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE id = $1
       AND user_id = $2
     RETURNING *`,
    [notificationId, userId]
  );

  return result.rows[0] || null;
};

// Menandai seluruh notifikasi sebagai dibaca
export const markAllNotificationsAsRead = async (userId) => {
  const result = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE user_id = $1
       AND is_read = FALSE
     RETURNING id`,
    [userId]
  );

  return result.rowCount;
};

// Menghapus satu notifikasi milik pengguna
export const deleteNotification = async (
  notificationId,
  userId
) => {
  const result = await pool.query(
    `DELETE FROM notifications
     WHERE id = $1
       AND user_id = $2
     RETURNING id`,
    [notificationId, userId]
  );

  return result.rows[0] || null;
};

// Menghapus seluruh notifikasi milik pengguna
export const deleteAllNotifications = async (userId) => {
  const result = await pool.query(
    `DELETE FROM notifications
     WHERE user_id = $1
     RETURNING id`,
    [userId]
  );

  return result.rowCount;
};
