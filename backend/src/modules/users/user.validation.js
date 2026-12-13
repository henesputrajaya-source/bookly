import { z } from "zod";

// ==========================================
// CREATE USER
// ==========================================
export const createUserSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),

  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(150, "Email maksimal 150 karakter."),

  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(72, "Password maksimal 72 karakter."),

  student_number: z
    .string()
    .trim()
    .max(30, "Nomor induk maksimal 30 karakter.")
    .optional()
    .nullable(),

  class_name: z
    .string()
    .trim()
    .max(50, "Nama kelas maksimal 50 karakter.")
    .optional()
    .nullable(),
});

// ==========================================
// UPDATE USER
// ==========================================
export const updateUserSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter.")
    .optional(),

  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(150, "Email maksimal 150 karakter.")
    .optional(),

  student_number: z
    .string()
    .trim()
    .max(30, "Nomor induk maksimal 30 karakter.")
    .optional()
    .nullable(),

  class_name: z
    .string()
    .trim()
    .max(50, "Nama kelas maksimal 50 karakter.")
    .optional()
    .nullable(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Minimal satu data harus diisi.",
  }
);

// ==========================================
// UPDATE USER STATUS
// ==========================================
export const updateUserStatusSchema = z.object({
  is_active: z.boolean({
    error: "Status akun harus berupa true atau false.",
  }),
});


 
// ==========================================
// VALIDATE USER ID
// ==========================================
export const userIdSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "ID anggota harus berupa bilangan bulat positif.")
    .transform(Number)
    .refine(Number.isSafeInteger, "ID anggota tidak valid."),
});
