
import express from "express";

import {
  register,
  login,
} from "./auth.controller.js";

import {
  getMyProfile,
  updateMyProfile,
  updateMyProfilePhoto,
} from "./profile.controller.js";

import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
} from "./auth.validation.js";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

import uploadProfilePhoto from "./profile.upload.js";
import { validateProfilePhoto } from "./profile.photo-validation.js";

const router = express.Router();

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

// REGISTRASI
router.post("/register", validate(registerSchema), register);

// LOGIN
router.post("/login", validate(loginSchema), login);

// PROFILE
router.get("/profile", authenticate, getMyProfile);

router.put(
  "/profile",
  authenticate,
  validate(updateProfileSchema),
  updateMyProfile
);

// UPLOAD FOTO PROFIL
router.post(
  "/profile/photo",
  authenticate,
  uploadProfilePhoto,
  validateProfilePhoto,
  updateMyProfilePhoto
);

// ADMIN TEST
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
