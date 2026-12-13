
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import pool from "./src/config/database.js";

dotenv.config();

const resetPassword = async () => {
  try {
    const email = "henes.test@example.com";

    // Ganti dengan password baru milikmu
    const newPassword = "puja1367";

    const passwordHash = await bcrypt.hash(newPassword, 12);

    const result = await pool.query(
      `UPDATE users
       SET password_hash = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE email = $2
         AND role = 'member'
       RETURNING id, full_name, email, role`,
      [passwordHash, email]
    );

    if (result.rows.length === 0) {
      console.log("Akun Member tidak ditemukan.");
    } else {
      console.log("Password berhasil diperbarui!");
      console.log(result.rows[0]);
    }
  } catch (error) {
    console.error("Gagal memperbarui password:", error.message);
  } finally {
    await pool.end();
  }
};

resetPassword();
