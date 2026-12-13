
import express from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from "./announcement.validation.js";

import {
  storeAnnouncement,
  indexAnnouncements,
  publishedAnnouncements,
  showAnnouncement,
  updateAnnouncementData,
  destroyAnnouncement,
} from "./announcement.controller.js";

const router = express.Router();

// ==========================================
// ADMIN ANNOUNCEMENT ROUTES
// ==========================================

// Menampilkan seluruh pengumuman termasuk draft
router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  indexAnnouncements
);

// Menampilkan detail pengumuman Admin
router.get(
  "/admin/:id",
  authenticate,
  authorize("admin"),
  showAnnouncement
);

// Membuat pengumuman
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createAnnouncementSchema),
  storeAnnouncement
);

// Memperbarui pengumuman
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateAnnouncementSchema),
  updateAnnouncementData
);

// Menghapus pengumuman
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  destroyAnnouncement
);

// ==========================================
// PUBLIC ANNOUNCEMENT ROUTES
// ==========================================

// Menampilkan pengumuman yang sudah diterbitkan
router.get("/", publishedAnnouncements);

// Menampilkan detail pengumuman yang sudah diterbitkan
router.get("/:id", showAnnouncement);

export default router;
