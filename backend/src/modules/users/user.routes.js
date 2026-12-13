
import express from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  createUserSchema,
  updateUserSchema,
  updateUserStatusSchema,
  userIdSchema,
} from "./user.validation.js";

import {
  indexUsers,
  showUser,
  storeUser,
  updateUserData,
  changeUserStatus,
  userLoanHistory,
} from "./user.controller.js";

const router = express.Router();

// Semua endpoint Users Management hanya untuk Admin
router.use(authenticate, authorize("admin"));

// ==========================================
// MEMBER MANAGEMENT
// ==========================================

// GET semua anggota
router.get("/", indexUsers);

// GET detail anggota
router.get(
  "/:id",
  validate(userIdSchema, "params"),
  showUser
);

// POST tambah anggota
router.post(
  "/",
  validate(createUserSchema),
  storeUser
);

// PUT ubah data anggota
router.put(
  "/:id",
  validate(userIdSchema, "params"),
  validate(updateUserSchema),
  updateUserData
);

// PATCH ubah status anggota
router.patch(
  "/:id/status",
  validate(userIdSchema, "params"),
  validate(updateUserStatusSchema),
  changeUserStatus
);

// GET riwayat peminjaman anggota
router.get(
  "/:id/loans",
  validate(userIdSchema, "params"),
  userLoanHistory
);

export default router;
