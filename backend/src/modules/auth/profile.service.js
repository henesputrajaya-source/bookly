
import pool from "../../config/database.js";

// ==========================================
// MENGAMBIL PROFIL PENGGUNA
// ==========================================
export const getProfile = async (userId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        email,
        role,
        student_number,
        class_name,
        profile_photo,
        is_active,
        created_at,
        updated_at
      FROM users
      WHERE id = $1
    `,
    [userId]
  );

  if (result.rows.length === 0) {
    const error = new Error("Profil pengguna tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// ==========================================
// MEMPERBARUI PROFIL PENGGUNA
// ==========================================
export const updateProfile = async (userId, role, data) => {
  const {
    full_name,
    email,
    student_number,
    class_name,
  } = data;

  if (
    role !== "member" &&
    (student_number !== undefined || class_name !== undefined)
  ) {
    const error = new Error(
      "Admin tidak dapat mengubah data NIS atau kelas."
    );
    error.statusCode = 400;
    throw error;
  }

  const fields = [];
  const values = [];

  const addField = (column, value) => {
    if (value !== undefined) {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    }
  };

  addField("full_name", full_name);
  addField("email", email);

  if (role === "member") {
    addField("student_number", student_number);
    addField("class_name", class_name);
  }

  if (fields.length === 0) {
    const error = new Error("Tidak ada data profil yang diperbarui.");
    error.statusCode = 400;
    throw error;
  }

  fields.push("updated_at = CURRENT_TIMESTAMP");

  values.push(userId);

  try {
    const result = await pool.query(
      `
        UPDATE users
        SET ${fields.join(", ")}
        WHERE id = $${values.length}
        RETURNING
          id,
          full_name,
          email,
          role,
          student_number,
          class_name,
          profile_photo,
          is_active,
          created_at,
          updated_at
      `,
      values
    );

    if (result.rows.length === 0) {
      const error = new Error("Profil pengguna tidak ditemukan.");
      error.statusCode = 404;
      throw error;
    }

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      if (error.constraint === "users_email_key") {
        const conflictError = new Error("Email sudah digunakan.");
        conflictError.statusCode = 409;
        throw conflictError;
      }

      if (error.constraint === "users_student_number_key") {
        const conflictError = new Error(
          "Nomor induk siswa sudah digunakan."
        );
        conflictError.statusCode = 409;
        throw conflictError;
      }
    }

    throw error;
  }
};


 // ==========================================
// MEMPERBARUI FOTO PROFIL
// ==========================================
export const updateProfilePhoto = async (userId, photoPath) => {
  const result = await pool.query(
    `
      UPDATE users
      SET
        profile_photo = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING
        id,
        full_name,
        email,
        role,
        student_number,
        class_name,
        profile_photo,
        is_active,
        created_at,
        updated_at
    `,
    [photoPath, userId]
  );

  if (result.rows.length === 0) {
    const error = new Error("Profil pengguna tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};
