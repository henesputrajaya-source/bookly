
import pool from "../../config/database.js";
import bcrypt from "bcrypt";

// ==========================================
// NORMALISASI DATA ANGGOTA
// ==========================================
const normalizeUserData = (data) => {
  const normalized = { ...data };

  if (Object.hasOwn(normalized, "full_name")) {
    normalized.full_name = normalized.full_name.trim();
  }

  if (Object.hasOwn(normalized, "email")) {
    normalized.email = normalized.email.trim().toLowerCase();
  }

  if (Object.hasOwn(normalized, "student_number")) {
    normalized.student_number =
      normalized.student_number?.trim() || null;
  }

  if (Object.hasOwn(normalized, "class_name")) {
    normalized.class_name =
      normalized.class_name?.trim() || null;
  }

  return normalized;
};

// ==========================================
// GET ALL MEMBERS
// ==========================================
export const getAllUsers = async () => {
  const result = await pool.query(`
    SELECT
      id,
      full_name,
      email,
      role,
      student_number,
      class_name,
      is_active,
      created_at,
      updated_at
    FROM users
    WHERE role = 'member'
    ORDER BY created_at DESC
  `);

  return result.rows;
};

// ==========================================
// GET MEMBER BY ID
// ==========================================
export const getUserById = async (id) => {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        email,
        role,
        student_number,
        class_name,
        is_active,
        created_at,
        updated_at
      FROM users
      WHERE id = $1
      AND role = 'member'
    `,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Anggota tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// ==========================================
// CREATE MEMBER
// ==========================================
export const createUser = async (data) => {
  const normalizedData = normalizeUserData(data);

  const passwordHash = await bcrypt.hash(
    normalizedData.password,
    12
  );

  try {
    const result = await pool.query(
      `
        INSERT INTO users (
          full_name,
          email,
          password_hash,
          role,
          student_number,
          class_name,
          is_active
        )
        VALUES ($1, $2, $3, 'member', $4, $5, true)
        RETURNING
          id,
          full_name,
          email,
          role,
          student_number,
          class_name,
          is_active,
          created_at,
          updated_at
      `,
      [
        normalizedData.full_name,
        normalizedData.email,
        passwordHash,
        normalizedData.student_number,
        normalizedData.class_name,
      ]
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      let message = "Data anggota sudah digunakan.";

      if (error.constraint === "users_email_key") {
        message = "Email sudah terdaftar.";
      }

      if (error.constraint === "users_student_number_key") {
        message = "Nomor induk siswa sudah digunakan.";
      }

      const conflictError = new Error(message);
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};

// ==========================================
// UPDATE MEMBER
// ==========================================
export const updateUser = async (id, data) => {
  const normalizedData = normalizeUserData(data);

  const userResult = await pool.query(
    `
      SELECT id, email
      FROM users
      WHERE id = $1
      AND role = 'member'
    `,
    [id]
  );

  if (userResult.rows.length === 0) {
    const error = new Error("Anggota tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  // Memeriksa email yang sudah digunakan
  if (Object.hasOwn(normalizedData, "email")) {
    const existingEmail = await pool.query(
      `
        SELECT id
        FROM users
        WHERE email = $1
        AND id != $2
      `,
      [normalizedData.email, id]
    );

    if (existingEmail.rows.length > 0) {
      const error = new Error(
        "Email sudah digunakan oleh pengguna lain."
      );
      error.statusCode = 409;
      throw error;
    }
  }

  const fields = [];
  const values = [];

  const allowedFields = [
    "full_name",
    "email",
    "student_number",
    "class_name",
  ];

  for (const field of allowedFields) {
    if (Object.hasOwn(normalizedData, field)) {
      values.push(normalizedData[field]);
      fields.push(`${field} = $${values.length}`);
    }
  }

  if (fields.length === 0) {
    const error = new Error("Tidak ada data yang diperbarui.");
    error.statusCode = 400;
    throw error;
  }

  values.push(id);

  try {
    const result = await pool.query(
      `
        UPDATE users
        SET
          ${fields.join(", ")},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $${values.length}
        AND role = 'member'
        RETURNING
          id,
          full_name,
          email,
          role,
          student_number,
          class_name,
          is_active,
          created_at,
          updated_at
      `,
      values
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      let message = "Data sudah digunakan oleh pengguna lain.";

      if (error.constraint === "users_email_key") {
        message = "Email sudah digunakan oleh pengguna lain.";
      }

      if (error.constraint === "users_student_number_key") {
        message = "Nomor induk siswa sudah digunakan oleh anggota lain.";
      }

      const conflictError = new Error(message);
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};

// ==========================================
// UPDATE MEMBER STATUS
// ==========================================
export const updateUserStatus = async (id, isActive) => {
  const result = await pool.query(
    `
      UPDATE users
      SET
        is_active = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      AND role = 'member'
      RETURNING
        id,
        full_name,
        email,
        role,
        student_number,
        class_name,
        is_active,
        created_at,
        updated_at
    `,
    [isActive, id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Anggota tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// ==========================================
// GET MEMBER LOAN HISTORY
// ==========================================
export const getUserLoanHistory = async (id) => {
  const user = await getUserById(id);

  const result = await pool.query(
    `
      SELECT
        l.id,
        l.loan_code,
        l.loan_date,
        l.due_date,
        l.status,
        l.created_at,
        COALESCE(SUM(li.quantity), 0)::int AS total_items
      FROM loans l
      LEFT JOIN loan_items li ON li.loan_id = l.id
      WHERE l.user_id = $1
      GROUP BY l.id
      ORDER BY l.created_at DESC
    `,
    [id]
  );

  return {
    member: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
    },
    loans: result.rows,
  };
};
