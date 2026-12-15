
import { z } from "zod";

// ==========================================
// VALIDASI ID NOTIFIKASI
// ==========================================
export const notificationIdSchema = z.object({
  id: z.coerce.number()
    .int("ID notifikasi harus berupa bilangan bulat")
    .positive("ID notifikasi harus lebih besar dari 0"),
});

// ==========================================
// VALIDASI QUERY NOTIFIKASI
// ==========================================
export const notificationQuerySchema = z.object({
  limit: z.coerce.number()
    .int("Limit harus berupa bilangan bulat")
    .min(1, "Limit minimal 1")
    .max(100, "Limit maksimal 100")
    .optional(),

  offset: z.coerce.number()
    .int("Offset harus berupa bilangan bulat")
    .min(0, "Offset tidak boleh negatif")
    .max(1000000, "Offset terlalu besar")
    .optional(),
});
