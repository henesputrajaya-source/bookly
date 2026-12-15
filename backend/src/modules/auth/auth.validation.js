
import { z } from "zod";

export const registerSchema = z.object({
  full_name: z.string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),

  email: z.string()
    .trim()
    .email("Format email tidak valid")
    .max(255, "Email maksimal 255 karakter")
    .toLowerCase(),

  password: z.string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter"),

  student_number: z.string()
    .trim()
    .min(1, "Nomor induk wajib diisi")
    .max(30, "Nomor induk maksimal 30 karakter"),

  class_name: z.string()
    .trim()
    .min(1, "Kelas wajib diisi")
    .max(50, "Kelas maksimal 50 karakter"),
});

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Format email tidak valid")
    .max(255, "Email maksimal 255 karakter")
    .toLowerCase(),

  password: z.string()
    .min(1, "Password wajib diisi")
    .max(72, "Password maksimal 72 karakter"),
});

// ==========================================
// VALIDASI UPDATE PROFILE
// ==========================================
export const updateProfileSchema = z.object({
  full_name: z.string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(150, "Nama maksimal 150 karakter")
    .optional(),

  email: z.string()
    .trim()
    .email("Format email tidak valid")
    .max(150, "Email maksimal 150 karakter")
    .toLowerCase()
    .optional(),

  student_number: z.string()
    .trim()
    .min(1, "Nomor induk tidak boleh kosong")
    .max(30, "Nomor induk maksimal 30 karakter")
    .optional(),

  class_name: z.string()
    .trim()
    .min(1, "Kelas tidak boleh kosong")
    .max(50, "Kelas maksimal 50 karakter")
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Minimal satu informasi profil harus diperbarui.",
  }
);