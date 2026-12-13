
import pool from "../../config/database.js";

// ==========================================
// NOTIFICATION HELPER
// ==========================================

// Mengirim notifikasi pengumuman kepada seluruh anggota aktif
const createAnnouncementNotifications = async (
  client,
  announcement
) => {
  await client.query(
    `INSERT INTO notifications (
      user_id,
      type,
      title,
      message,
      link,
      reference_type,
      reference_id
    )
    SELECT
      u.id,
      'announcement_published',
      'Pengumuman Baru',
      $1,
      '/anggota/pengumuman',
      'announcement',
      $2
    FROM users u
    WHERE u.role = 'member'
      AND u.is_active = true
    ON CONFLICT (
      user_id,
      type,
      reference_type,
      reference_id
    )
    WHERE reference_type IS NOT NULL
      AND reference_id IS NOT NULL
    DO NOTHING`,
    [
      `Pengumuman baru telah diterbitkan: ${announcement.title}`,
      announcement.id,
    ]
  );
};

// ==========================================
// ANNOUNCEMENT MANAGEMENT
// ==========================================

// Membuat pengumuman
export const createAnnouncement = async (data, adminId) => {
  const client = await pool.connect();
  const isPublished = data.is_published ?? false;

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO announcements (
        title,
        content,
        created_by,
        is_published,
        published_at
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        data.title,
        data.content,
        adminId,
        isPublished,
        isPublished ? new Date() : null,
      ]
    );

    const announcement = result.rows[0];

    // Kirim notifikasi jika pengumuman langsung diterbitkan
    if (isPublished) {
      await createAnnouncementNotifications(
        client,
        announcement
      );
    }

    await client.query("COMMIT");

    return announcement;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Menampilkan seluruh pengumuman (Admin)
export const getAllAnnouncements = async () => {
  const result = await pool.query(
    `SELECT
      a.*,
      u.full_name AS creator_name
     FROM announcements a
     JOIN users u ON u.id = a.created_by
     ORDER BY a.created_at DESC`
  );

  return result.rows;
};

// Menampilkan pengumuman yang sudah diterbitkan (Publik)
export const getPublishedAnnouncements = async () => {
  const result = await pool.query(
    `SELECT
      a.id,
      a.title,
      a.content,
      a.published_at,
      a.created_at,
      u.full_name AS creator_name
     FROM announcements a
     JOIN users u ON u.id = a.created_by
     WHERE a.is_published = true
     ORDER BY a.published_at DESC`
  );

  return result.rows;
};

// Menampilkan detail pengumuman
export const getAnnouncementById = async (
  id,
  includeUnpublished = false
) => {
  const result = await pool.query(
    `SELECT
      a.*,
      u.full_name AS creator_name
     FROM announcements a
     JOIN users u ON u.id = a.created_by
     WHERE a.id = $1
     AND ($2::boolean = true OR a.is_published = true)`,
    [id, includeUnpublished]
  );

  if (result.rows.length === 0) {
    const error = new Error("Pengumuman tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Memperbarui pengumuman
export const updateAnnouncement = async (id, data) => {
  const client = await pool.connect();

  const allowedFields = [
    "title",
    "content",
    "is_published",
  ];

  const fields = Object.entries(data).filter(
    ([key]) => allowedFields.includes(key)
  );

  if (fields.length === 0) {
    const error = new Error("Tidak ada data yang diperbarui");
    error.statusCode = 400;
    throw error;
  }

  try {
    await client.query("BEGIN");

    // Mengunci pengumuman agar perubahan status konsisten
    const existingResult = await client.query(
      `SELECT *
       FROM announcements
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (existingResult.rows.length === 0) {
      const error = new Error("Pengumuman tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    const existingAnnouncement = existingResult.rows[0];

    const setClauses = fields.map(
      ([key], index) => `${key} = $${index + 1}`
    );

    const values = fields.map(([, value]) => value);

    if (data.is_published === true) {
      setClauses.push(
        "published_at = COALESCE(published_at, CURRENT_TIMESTAMP)"
      );
    } else if (data.is_published === false) {
      setClauses.push("published_at = NULL");
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");

    const result = await client.query(
      `UPDATE announcements
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length + 1}
       RETURNING *`,
      [...values, id]
    );

    const announcement = result.rows[0];

    // Notifikasi hanya ketika status berubah dari draft menjadi publik
    const newlyPublished =
      !existingAnnouncement.is_published &&
      announcement.is_published;

    if (newlyPublished) {
      await createAnnouncementNotifications(
        client,
        announcement
      );
    }

    await client.query("COMMIT");

    return announcement;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Menghapus pengumuman
export const deleteAnnouncement = async (id) => {
  const result = await pool.query(
    `DELETE FROM announcements
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Pengumuman tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};
