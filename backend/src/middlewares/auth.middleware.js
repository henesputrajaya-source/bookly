
import jwt from "jsonwebtoken";
import pool from "../config/database.js";

export const authenticate = async (req, res, next) => {
  try {
    // 1. Mengambil token dari Header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Akses ditolak. Token tidak ditemukan.",
      });
    }

    const token = authHeader.split(" ")[1];

    // 2. Memverifikasi token JWT
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid atau sudah kedaluwarsa.",
      });
    }

    // 3. Memastikan token memiliki ID pengguna
    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Token tidak memiliki identitas pengguna yang valid.",
      });
    }

    // 4. Memeriksa status akun langsung ke database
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
          is_active
        FROM users
        WHERE id = $1
      `,
      [decoded.id]
    );

    // 5. Menolak akun yang tidak ditemukan
    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Akun pengguna tidak ditemukan.",
      });
    }

    const user = result.rows[0];

    // 6. Menolak akun yang sudah dinonaktifkan
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Akun kamu telah dinonaktifkan.",
      });
    }

    // 7. Menggunakan identitas terbaru dari database
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};
