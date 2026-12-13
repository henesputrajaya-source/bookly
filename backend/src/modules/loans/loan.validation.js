
import { z } from "zod";

// Validasi pengajuan peminjaman oleh anggota
export const createLoanSchema = z.object({
  items: z
    .array(
      z.object({
        book_id: z
          .number()
          .int("ID buku harus berupa bilangan bulat")
          .positive("ID buku tidak valid"),

        quantity: z
          .number()
          .int("Jumlah buku harus berupa bilangan bulat")
          .min(1, "Minimal meminjam 1 buku"),
      })
    )
    .min(1, "Minimal harus memilih 1 buku"),

  notes: z
    .string()
    .max(500, "Catatan maksimal 500 karakter")
    .optional()
    .nullable(),
});


export const borrowLoanSchema = z.object({
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        value > new Date().toISOString().slice(0, 10)
      );
    }, "Tanggal pengembalian harus berupa tanggal yang valid dan setelah hari ini"),
});

export const returnLoanSchema = z.object({
  items: z
    .array(
      z.object({
        loan_item_id: z.number().int().positive(),
        quantity: z.number().int().positive(),
        condition: z.enum(["good", "damaged", "lost"]),
      })
    )
    .min(1, "Minimal harus memilih 1 buku")
    .refine(
      (items) =>
        new Set(items.map((item) => item.loan_item_id)).size === items.length,
      "ID item peminjaman tidak boleh duplikat"
    ),
});
