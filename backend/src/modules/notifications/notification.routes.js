
import express from "express";

import {
  getMyNotifications,
  readNotification,
  readAllNotifications,
  removeNotification,
  removeAllNotifications,
} from "./notification.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Semua endpoint notifikasi wajib login
router.use(authenticate);

// Mengambil notifikasi pengguna
router.get("/", getMyNotifications);

// Menandai semua notifikasi sebagai dibaca
router.patch("/read-all", readAllNotifications);

// Menandai satu notifikasi sebagai dibaca
router.patch("/:id/read", readNotification);

// Menghapus semua notifikasi
router.delete("/", removeAllNotifications);

// Menghapus satu notifikasi
router.delete("/:id", removeNotification);

export default router;
