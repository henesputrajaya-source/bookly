
import { z } from "zod";

export const activityLogQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Halaman harus berupa bilangan bulat.")
    .min(1, "Halaman minimal 1.")
    .max(1000000, "Halaman terlalu besar.")
    .optional(),

  limit: z.coerce
    .number()
    .int("Limit harus berupa bilangan bulat.")
    .min(1, "Limit minimal 1.")
    .max(100, "Limit maksimal 100.")
    .optional(),

  search: z.string()
    .trim()
    .max(100, "Pencarian maksimal 100 karakter.")
    .optional(),
});
