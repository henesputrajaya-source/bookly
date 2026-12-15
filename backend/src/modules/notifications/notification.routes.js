
import express from "express";

import {
  getMyNotifications,
  readNotification,
  readAllNotifications,
  removeNotification,
  removeAllNotifications,
} from "./notification.controller.js";

import {
  notificationIdSchema,
  notificationQuerySchema,
} from "./notification.validation.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Middleware validasi
const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validasi parameter notifikasi gagal.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.query = result.data;
  next();
};

const validateParams = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.params);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "ID notifikasi tidak valid.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.params = result.data;
  next();
};

// Semua endpoint wajib login
router.use(authenticate);

// Mengambil notifikasi pengguna
router.get("/", validateQuery(notificationQuerySchema), getMyNotifications);

// Menandai semua notifikasi sebagai dibaca
router.patch("/read-all", readAllNotifications);

// Menandai satu notifikasi sebagai dibaca
router.patch("/:id/read", validateParams(notificationIdSchema), readNotification);

// Menghapus semua notifikasi
router.delete("/", removeAllNotifications);

// Menghapus satu notifikasi
router.delete("/:id", validateParams(notificationIdSchema), removeNotification);

export default router;
