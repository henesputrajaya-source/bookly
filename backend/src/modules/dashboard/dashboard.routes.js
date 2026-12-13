
import express from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

import {
  adminDashboard,
  memberDashboard,
} from "./dashboard.controller.js";

const router = express.Router();

// ==========================================
// ADMIN DASHBOARD
// ==========================================
router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  adminDashboard
);

// ==========================================
// MEMBER DASHBOARD
// ==========================================
router.get(
  "/member",
  authenticate,
  authorize("member"),
  memberDashboard
);

export default router;
