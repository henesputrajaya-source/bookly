import express from "express";

import {
  index,
  show,
  store,
  update,
  destroy,
} from "./category.controller.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation.js";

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

// Menampilkan semua kategori
router.get("/", index);

// Menampilkan detail kategori
router.get("/:id", show);

// Menambahkan kategori (Admin)
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createCategorySchema),
  store
);

// Memperbarui kategori (Admin)
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateCategorySchema),
  update
);

// Menghapus kategori (Admin)
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  destroy
);

export default router;

const validateId = (req, res, next) => {
  const id = req.params.id;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "ID kategori tidak valid.",
    });
  }

  next();
};
router.get("/:id", validateId, show);

router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validateId,
  validate(updateCategorySchema),
  update
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateId,
  destroy
);