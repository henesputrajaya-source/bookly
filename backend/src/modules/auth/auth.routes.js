
import express from "express";
import {
  register,
  login,
} from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
} from "./auth.validation.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

import { authorize } from "../../middlewares/role.middleware.js";

const router = express.Router();

// Middleware validasi
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

// Endpoint registrasi
router.post(
  "/register",
  validate(registerSchema),
  register
);

// Endpoint login
router.post(
  "/login",
  validate(loginSchema),
  login
);

router.get("/profile", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Autentikasi berhasil",
    user: req.user,
  });
});

router.get(
  "/admin-test",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Selamat datang, Admin Bookly!",
      user: req.user,
    });
  }
);

export default router;
