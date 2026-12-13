
import { z } from "zod";

// Validasi pembuatan data petugas
export const createStaffSchema = z.object({
  full_name: z
    .string()
    .min(3, "Nama petugas minimal 3 karakter")
    .max(150, "Nama petugas maksimal 150 karakter"),

  position: z
    .string()
    .min(2, "Jabatan minimal 2 karakter")
    .max(100, "Jabatan maksimal 100 karakter"),

  phone: z
    .string()
    .max(20, "Nomor telepon maksimal 20 karakter")
    .optional()
    .nullable(),
});

// Validasi perubahan data petugas
export const updateStaffSchema = createStaffSchema.partial();

// Validasi pembuatan jadwal petugas
export const createScheduleSchema = z.object({
  staff_id: z.number().int().positive(),

  schedule_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Tanggal jadwal tidak valid"),

  start_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format jam harus HH:MM"),

  end_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format jam harus HH:MM"),

  status: z
    .enum(["scheduled", "absent", "replaced", "completed"])
    .optional(),

  notes: z.string().max(500).optional().nullable(),
}).refine(
  (data) => data.end_time > data.start_time,
  {
    message: "Jam selesai harus setelah jam mulai",
    path: ["end_time"],
  }
);

// Validasi perubahan jadwal
export const updateScheduleSchema = z.object({
  staff_id: z.number().int().positive().optional(),

  schedule_date: createScheduleSchema.shape.schedule_date.optional(),

  start_time: createScheduleSchema.shape.start_time.optional(),

  end_time: createScheduleSchema.shape.end_time.optional(),

  status: z
    .enum(["scheduled", "absent", "replaced", "completed"])
    .optional(),

  notes: z.string().max(500).optional().nullable(),
}).refine(
  (data) =>
    !data.start_time ||
    !data.end_time ||
    data.end_time > data.start_time,
  {
    message: "Jam selesai harus setelah jam mulai",
    path: ["end_time"],
  }
);
