
import { z } from "zod";

// ==========================================
// VALIDASI FORMAT TANGGAL
// ==========================================
const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const dateSchema = z.string()
  .trim()
  .refine(
    isValidDate,
    "Tanggal harus menggunakan format YYYY-MM-DD dan merupakan tanggal yang valid"
  )
  .optional();

// ==========================================
// VALIDASI RENTANG TANGGAL
// ==========================================
const validateDateRange = (schema) => {
  return schema.superRefine((data, context) => {
    if (
      data.start_date &&
      data.end_date &&
      data.start_date > data.end_date
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end_date"],
        message: "Tanggal akhir tidak boleh lebih awal dari tanggal awal",
      });
    }
  });
};

// ==========================================
// VALIDASI PAGINATION
// ==========================================
const paginationSchema = {
 page: z.coerce.number()
  .int("Nomor halaman harus berupa bilangan bulat")
  .min(1, "Halaman minimal 1")
  .max(1000000, "Halaman terlalu besar")
  .optional(),

  limit: z.coerce.number()
    .int("Jumlah data harus berupa bilangan bulat")
    .min(1, "Jumlah data minimal 1")
    .max(100, "Jumlah data maksimal 100")
    .optional(),
};

// ==========================================
// VALIDASI TANGGAL
// ==========================================
const dateRangeFields = {
  start_date: dateSchema,
  end_date: dateSchema,
};

// ==========================================
// VALIDASI RINGKASAN LAPORAN
// ==========================================
export const reportSummarySchema = validateDateRange(
  z.object({
    ...dateRangeFields,
  })
);

// ==========================================
// VALIDASI LAPORAN PEMINJAMAN
// ==========================================
export const loanReportSchema = validateDateRange(
  z.object({
    ...dateRangeFields,
    ...paginationSchema,

    status: z.enum([
      "pending",
      "approved",
      "borrowed",
      "returned",
      "rejected",
    ]).optional(),

    search: z.string()
      .trim()
      .max(100, "Pencarian maksimal 100 karakter")
      .optional(),
  })
);

// ==========================================
// VALIDASI LAPORAN PENGEMBALIAN
// ==========================================
export const returnReportSchema = validateDateRange(
  z.object({
    ...dateRangeFields,
    ...paginationSchema,

    return_condition: z.enum([
      "good",
      "damaged",
      "lost",
    ]).optional(),

    search: z.string()
      .trim()
      .max(100, "Pencarian maksimal 100 karakter")
      .optional(),
  })
);

// ==========================================
// VALIDASI LAPORAN KETERLAMBATAN
// ==========================================
export const overdueReportSchema = validateDateRange(
  z.object({
    ...dateRangeFields,
    ...paginationSchema,

    search: z.string()
      .trim()
      .max(100, "Pencarian maksimal 100 karakter")
      .optional(),
  })
);
