
import express from "express";

import {
  store,
  myLoans,
  index,
  show,
  approve,
  reject,
  borrow,
  returnBooks,
} from "./loan.controller.js";

import {
  createLoanSchema,
  borrowLoanSchema,
  returnLoanSchema,
} from "./loan.validation.js";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

import { validate } from "../../middlewares/validate.middleware.js";

const router = express.Router();

// Member mengajukan peminjaman
router.post(
  "/",
  authenticate,
  authorize("member"),
  validate(createLoanSchema),
  store
);

// Member melihat riwayat peminjaman sendiri
router.get(
  "/my",
  authenticate,
  authorize("member"),
  myLoans
);

// Admin melihat seluruh peminjaman
router.get(
  "/",
  authenticate,
  authorize("admin"),
  index
);

// Admin dan Member melihat detail peminjaman
router.get(
  "/:id",
  authenticate,
  authorize("admin", "member"),
  show
);

// Admin menyetujui pengajuan
router.patch(
  "/:id/approve",
  authenticate,
  authorize("admin"),
  approve
);

// Admin menolak pengajuan
router.patch(
  "/:id/reject",
  authenticate,
  authorize("admin"),
  reject
);

// Admin menyerahkan buku
router.patch(
  "/:id/borrow",
  authenticate,
  authorize("admin"),
  validate(borrowLoanSchema),
  borrow
);

// Admin memproses pengembalian buku
router.patch(
  "/:id/return",
  authenticate,
  authorize("admin"),
  validate(returnLoanSchema),
  returnBooks
);

export default router;
