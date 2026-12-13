
import { z } from "zod";

// Validasi pembuatan pengumuman
export const createAnnouncementSchema = z.object({
  title: z
    .string()
    .min(5, "Judul minimal 5 karakter")
    .max(200, "Judul maksimal 200 karakter"),

  content: z
    .string()
    .min(10, "Isi pengumuman minimal 10 karakter"),

  is_published: z.boolean().optional(),
});

// Validasi perubahan pengumuman
export const updateAnnouncementSchema = z.object({
  title: z
    .string()
    .min(5, "Judul minimal 5 karakter")
    .max(200, "Judul maksimal 200 karakter")
    .optional(),

  content: z
    .string()
    .min(10, "Isi pengumuman minimal 10 karakter")
    .optional(),

  is_published: z.boolean().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Minimal harus ada satu data yang diperbarui",
  }
);
