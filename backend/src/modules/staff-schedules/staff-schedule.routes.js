
import express from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  createStaffSchema,
  updateStaffSchema,
  createScheduleSchema,
  updateScheduleSchema,
} from "./staff-schedule.validation.js";

import {
  storeStaff,
  indexStaff,
  showStaff,
  updateStaffData,
  deactivateStaffData,
  activateStaffData,
  storeSchedule,
  indexSchedules,
  schedulesByDate,
  showSchedule,
  updateScheduleData,
  destroySchedule,
} from "./staff-schedule.controller.js";

const router = express.Router();

// ==========================================
// STAFF ROUTES
// ==========================================

// Menampilkan seluruh petugas (Admin)
router.get(
  "/staff",
  authenticate,
  authorize("admin"),
  indexStaff
);

// Menampilkan detail petugas (Admin)
router.get(
  "/staff/:id",
  authenticate,
  authorize("admin"),
  showStaff
);

// Menambahkan petugas (Admin)
router.post(
  "/staff",
  authenticate,
  authorize("admin"),
  validate(createStaffSchema),
  storeStaff
);

// Memperbarui petugas (Admin)
router.put(
  "/staff/:id",
  authenticate,
  authorize("admin"),
  validate(updateStaffSchema),
  updateStaffData
);

// Menonaktifkan petugas (Admin)
router.patch(
  "/staff/:id/deactivate",
  authenticate,
  authorize("admin"),
  deactivateStaffData
);

 // Mengaktifkan kembali petugas (Admin)
router.patch(
  "/staff/:id/activate",
  authenticate,
  authorize("admin"),
  activateStaffData
);

// ==========================================
// SCHEDULE ROUTES
// ==========================================

// Menampilkan jadwal berdasarkan tanggal (Publik)
router.get("/date/:date", schedulesByDate);

// Menampilkan seluruh jadwal (Publik)
router.get("/", indexSchedules);

// Menampilkan detail jadwal (Publik)
router.get("/:id", showSchedule);

// Menambahkan jadwal (Admin)
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createScheduleSchema),
  storeSchedule
);

// Memperbarui jadwal (Admin)
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateScheduleSchema),
  updateScheduleData
);

// Menghapus jadwal (Admin)
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  destroySchedule
);

export default router;
