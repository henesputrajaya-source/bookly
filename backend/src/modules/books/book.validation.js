
import { z } from "zod";

// Helper untuk field teks opsional
const optionalText = (schema) =>
  z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;

      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    },
    schema.nullable().optional()
  );

// Validasi ketika menambahkan buku
export const createBookSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Judul buku minimal 2 karakter")
    .max(200, "Judul buku maksimal 200 karakter"),

  author: z
    .string()
    .trim()
    .min(2, "Nama penulis minimal 2 karakter")
    .max(150, "Nama penulis maksimal 150 karakter"),

  publisher: optionalText(
    z.string().max(150, "Nama penerbit maksimal 150 karakter")
  ),

  publication_year: z
    .number()
    .int("Tahun terbit harus berupa bilangan bulat")
    .min(1000, "Tahun terbit tidak valid")
    .max(new Date().getFullYear() + 1, "Tahun terbit tidak valid")
    .optional()
    .nullable(),

  isbn: optionalText(
    z.string().max(20, "ISBN maksimal 20 karakter")
  ),

  category_id: z
    .number()
    .int("Kategori harus berupa ID bilangan bulat")
    .positive("Kategori tidak valid"),

  total_stock: z
    .number()
    .int("Stok harus berupa bilangan bulat")
    .min(0, "Stok tidak boleh negatif"),

  shelf_location: optionalText(
    z.string().max(100, "Lokasi rak maksimal 100 karakter")
  ),

  description: optionalText(
    z.string()
  ),

  cover_url: optionalText(
    z.string()
      .url("Format URL sampul tidak valid")
      .refine(
        (value) => /^https?:\/\//i.test(value),
        "URL sampul harus menggunakan HTTP atau HTTPS"
      )
  ),
});

// Validasi ketika memperbarui buku
export const updateBookSchema = createBookSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Minimal satu data harus diubah"
  );
