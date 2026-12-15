
import pool from "../../config/database.js";

// ==========================================
// CREATE ACTIVITY LOG
// ==========================================
export const createActivityLog = async ({
  userId = null,
  action,
  description = null,
}) => {
  const result = await pool.query(
    `INSERT INTO activity_logs (
      user_id,
      action,
      description
    )
    VALUES ($1, $2, $3)
    RETURNING *`,
    [userId, action, description]
  );

  return result.rows[0];
};

// ==========================================
// GET ACTIVITY LOGS
// ==========================================
export const getActivityLogs = async ({
  page = 1,
  limit = 20,
  search = "",
} = {}) => {
  // Normalisasi parameter pagination
  page = Math.max(1, Math.floor(Number(page) || 1));
  limit = Math.min(
    100,
    Math.max(1, Math.floor(Number(limit) || 20))
  );

  const offset = (page - 1) * limit;

  const values = [];
  let whereClause = "";

  // Pencarian aktivitas
  if (search.trim()) {
    values.push(`%${search.trim()}%`);

    whereClause = `
      WHERE (
        al.action ILIKE $1
        OR al.description ILIKE $1
        OR u.full_name ILIKE $1
        OR u.email ILIKE $1
      )
    `;
  }

  // Menghitung total aktivitas
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM activity_logs al
     LEFT JOIN users u ON u.id = al.user_id
     ${whereClause}`,
    values
  );

  // Mengambil data aktivitas
  const dataValues = [...values, limit, offset];

  const result = await pool.query(
    `SELECT
      al.id,
      al.user_id,
      u.full_name,
      u.email,
      al.action,
      al.description,
      al.created_at
    FROM activity_logs al
    LEFT JOIN users u ON u.id = al.user_id
    ${whereClause}
    ORDER BY al.created_at DESC, al.id DESC
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}`,
    dataValues
  );

  const total = countResult.rows[0].total;

  return {
    activities: result.rows,
    pagination: {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    },
  };
};
