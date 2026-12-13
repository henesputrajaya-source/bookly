
import express from "express";

import {
  getSummary,
  getLoans,
  getReturns,
  getOverdue,
} from "./report.controller.js";

import {
  reportSummarySchema,
  loanReportSchema,
  returnReportSchema,
  overdueReportSchema,
} from "./report.validation.js";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = express.Router();

// ==========================================
// MIDDLEWARE VALIDASI QUERY
// ==========================================
const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validasi parameter laporan gagal.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  next();
};

// Seluruh endpoint laporan hanya dapat diakses admin
router.use(authenticate);
router.use(authorize("admin"));

// ==========================================
// RINGKASAN LAPORAN
// GET /api/reports/summary
// ==========================================
router.get(
  "/summary",
  validateQuery(reportSummarySchema),
  getSummary
);

// ==========================================
// LAPORAN PEMINJAMAN
// GET /api/reports/loans
// ==========================================
router.get(
  "/loans",
  validateQuery(loanReportSchema),
  getLoans
);

// ==========================================
// LAPORAN PENGEMBALIAN
// GET /api/reports/returns
// ==========================================
router.get(
  "/returns",
  validateQuery(returnReportSchema),
  getReturns
);

// ==========================================
// LAPORAN KETERLAMBATAN
// GET /api/reports/overdue
// ==========================================
router.get(
  "/overdue",
  validateQuery(overdueReportSchema),
  getOverdue
);

export default router;
