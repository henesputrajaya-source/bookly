
import pool from "../../config/database.js";
import bcrypt from "bcrypt";
import { generateToken } from "../../utils/jwt.js";
import { createActivityLog } from "../activity-logs/activity-log.service.js";

// ==========================================
// REGISTRASI PENGGUNA
// ==========================================
export const registerUser = async (data) => {
  const {
    full_name,
    email,
    password,
    student_number,
    class_name,
  } = data;

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      `
        INSERT INTO users (
          full_name,
          email,
          password_hash,
          role,
          student_number,
          class_name
        )
        VALUES ($1, $2, $3, 'member', $4, $5)
        RETURNING
          id,
          full_name,
          email,
          role,
          student_number,
          class_name
      `,
      [
        full_name,
        email,
        passwordHash,
        student_number,
        class_name,
      ]
    );

    const newUser = result.rows[0];

    // Catat aktivitas registrasi
    try {
      await createActivityLog({
        userId: newUser.id,
        action: "REGISTER",
        description: `${newUser.full_name} berhasil mendaftar sebagai anggota Bookly.`,
      });
    } catch (error) {
      console.error(
        "Gagal mencatat aktivitas registrasi:",
        error.message
      );
    }

    return newUser;
  } catch (error) {
    if (error.code === "23505") {
      let message = "Data pengguna sudah digunakan.";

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
// LOGIN PENGGUNA
// ==========================================

export const loginUser = async (email, password) => {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error("Email atau password salah");
  }

  const user = result.rows[0];

  if (!user.is_active) {
    throw new Error("Akun tidak aktif");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new Error("Email atau password salah");
  }

  const token = generateToken({
    id: user.id,
    role: user.role,
  });

  // Catat aktivitas login yang berhasil
  try {
    await createActivityLog({
      userId: user.id,
      action: "LOGIN",
      description: `${user.full_name} berhasil login ke Bookly.`,
    });
  } catch (error) {
    // Kegagalan pencatatan tidak boleh menggagalkan login
    console.error("Gagal mencatat aktivitas login:", error.message);
  }

  return {
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};
