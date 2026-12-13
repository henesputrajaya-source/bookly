
import pool from "../../config/database.js";

// ==========================================
// STAFF MANAGEMENT
// ==========================================

// Menambahkan petugas perpustakaan
export const createStaff = async (data) => {
  const result = await pool.query(
    `INSERT INTO staff (full_name, position, phone)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [
      data.full_name,
      data.position,
      data.phone ?? null,
    ]
  );

  return result.rows[0];
};

// Menampilkan seluruh petugas
export const getAllStaff = async () => {
  const result = await pool.query(
    `SELECT *
     FROM staff
     ORDER BY full_name ASC`
  );

  return result.rows;
};

// Menampilkan detail petugas
export const getStaffById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM staff
     WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Data petugas tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Memperbarui data petugas
export const updateStaff = async (id, data) => {
  const allowedFields = [
    "full_name",
    "position",
    "phone",
  ];

  const fields = Object.entries(data).filter(
    ([key]) => allowedFields.includes(key)
  );

  if (fields.length === 0) {
    const error = new Error("Tidak ada data yang diperbarui");
    error.statusCode = 400;
    throw error;
  }

  const setClause = fields
    .map(([key], index) => `${key} = $${index + 1}`)
    .join(", ");

  const values = fields.map(([, value]) => value);

  const result = await pool.query(
    `UPDATE staff
     SET ${setClause}
     WHERE id = $${values.length + 1}
     RETURNING *`,
    [...values, id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Data petugas tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Menonaktifkan petugas
export const deactivateStaff = async (id) => {
  const result = await pool.query(
    `UPDATE staff
     SET is_active = false
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Data petugas tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


// Mengaktifkan kembali petugas
export const activateStaff = async (id) => {
  const result = await pool.query(
    `UPDATE staff
     SET is_active = true
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Data petugas tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


// ==========================================
// STAFF SCHEDULE MANAGEMENT
// ==========================================


// Menambahkan jadwal petugas
export const createSchedule = async (data) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Kunci data petugas agar proses pembuatan jadwal
    // untuk petugas yang sama berjalan secara bergantian.
    const staffResult = await client.query(
      `SELECT id
       FROM staff
       WHERE id = $1 AND is_active = true
       FOR UPDATE`,
      [data.staff_id]
    );

    if (staffResult.rows.length === 0) {
      const error = new Error(
        "Petugas tidak ditemukan atau sudah tidak aktif"
      );
      error.statusCode = 404;
      throw error;
    }

    // Periksa apakah petugas sudah memiliki jadwal
    // yang waktunya bertabrakan pada tanggal yang sama.
    const conflictResult = await client.query(
      `SELECT id
       FROM staff_schedules
       WHERE staff_id = $1
         AND schedule_date = $2
         AND start_time < $4
         AND end_time > $3
       LIMIT 1`,
      [
        data.staff_id,
        data.schedule_date,
        data.start_time,
        data.end_time,
      ]
    );

    if (conflictResult.rows.length > 0) {
      const error = new Error(
        "Jadwal petugas bertabrakan dengan jadwal lain"
      );
      error.statusCode = 409;
      throw error;
    }

    const result = await client.query(
      `INSERT INTO staff_schedules (
        staff_id,
        schedule_date,
        start_time,
        end_time,
        status,
        notes
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        data.staff_id,
        data.schedule_date,
        data.start_time,
        data.end_time,
        data.status ?? "scheduled",
        data.notes ?? null,
      ]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Menampilkan seluruh jadwal
export const getAllSchedules = async () => {
  const result = await pool.query(
    `SELECT
      ss.id,
      ss.staff_id,
      s.full_name AS staff_name,
      s.position,
      ss.schedule_date,
      ss.start_time,
      ss.end_time,
      ss.status,
      ss.notes,
      ss.created_at
     FROM staff_schedules ss
     JOIN staff s ON s.id = ss.staff_id
     ORDER BY ss.schedule_date DESC, ss.start_time ASC`
  );

  return result.rows;
};

// Menampilkan jadwal berdasarkan tanggal
export const getSchedulesByDate = async (date) => {
  const result = await pool.query(
    `SELECT
      ss.id,
      ss.staff_id,
      s.full_name AS staff_name,
      s.position,
      ss.schedule_date,
      ss.start_time,
      ss.end_time,
      ss.status,
      ss.notes
     FROM staff_schedules ss
     JOIN staff s ON s.id = ss.staff_id
     WHERE ss.schedule_date = $1
     ORDER BY ss.start_time ASC`,
    [date]
  );

  return result.rows;
};

// Menampilkan detail jadwal
export const getScheduleById = async (id) => {
  const result = await pool.query(
    `SELECT
      ss.*,
      s.full_name AS staff_name,
      s.position
     FROM staff_schedules ss
     JOIN staff s ON s.id = ss.staff_id
     WHERE ss.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Data jadwal tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Memperbarui jadwal

// Memperbarui jadwal
export const updateSchedule = async (id, data) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const allowedFields = [
      "staff_id",
      "schedule_date",
      "start_time",
      "end_time",
      "status",
      "notes",
    ];

    const fields = Object.entries(data).filter(
      ([key]) => allowedFields.includes(key)
    );

    if (fields.length === 0) {
      const error = new Error("Tidak ada data yang diperbarui");
      error.statusCode = 400;
      throw error;
    }

    // Ambil dan kunci jadwal lama.
    const scheduleResult = await client.query(
      `SELECT *
       FROM staff_schedules
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (scheduleResult.rows.length === 0) {
      const error = new Error("Data jadwal tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    const oldSchedule = scheduleResult.rows[0];

    // Gabungkan data lama dengan data baru.
    const updatedSchedule = {
      ...oldSchedule,
      ...data,
    };

    // Pastikan jam selesai setelah jam mulai,
    // termasuk jika hanya salah satu jam yang diubah.
    if (updatedSchedule.end_time <= updatedSchedule.start_time) {
      const error = new Error(
        "Jam selesai harus setelah jam mulai"
      );
      error.statusCode = 400;
      throw error;
    }

    // Pastikan petugas tujuan masih aktif.
    const staffResult = await client.query(
      `SELECT id
       FROM staff
       WHERE id = $1 AND is_active = true
       FOR UPDATE`,
      [updatedSchedule.staff_id]
    );

    if (staffResult.rows.length === 0) {
      const error = new Error(
        "Petugas tidak ditemukan atau sudah tidak aktif"
      );
      error.statusCode = 404;
      throw error;
    }

    // Periksa bentrok dengan jadwal lain.
    // Jadwal yang sedang diperbarui tidak dihitung.
    const conflictResult = await client.query(
      `SELECT id
       FROM staff_schedules
       WHERE staff_id = $1
         AND schedule_date = $2
         AND start_time < $4
         AND end_time > $3
         AND id <> $5
       LIMIT 1`,
      [
        updatedSchedule.staff_id,
        updatedSchedule.schedule_date,
        updatedSchedule.start_time,
        updatedSchedule.end_time,
        id,
      ]
    );

    if (conflictResult.rows.length > 0) {
      const error = new Error(
        "Jadwal petugas bertabrakan dengan jadwal lain"
      );
      error.statusCode = 409;
      throw error;
    }

    const setClause = fields
      .map(([key], index) => `${key} = $${index + 1}`)
      .join(", ");

    const values = fields.map(([, value]) => value);

    const result = await client.query(
      `UPDATE staff_schedules
       SET ${setClause}
       WHERE id = $${values.length + 1}
       RETURNING *`,
      [...values, id]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Menghapus jadwal
export const deleteSchedule = async (id) => {
  const result = await pool.query(
    `DELETE FROM staff_schedules
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Data jadwal tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};
