
import express from "express";

import {
  index,
  show,
  store,
  update,
  destroy,
} from "./book.controller.js";

import {
  createBookSchema,
  updateBookSchema,
} from "./book.validation.js";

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

// Menampilkan seluruh buku
router.get("/", index);

// Menampilkan detail buku
router.get("/:id", show);

// Menambahkan buku (Admin)
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createBookSchema),
  store
);

// Memperbarui buku (Admin)
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateBookSchema),
  update
);

// Menghapus buku (Admin)
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  destroy
);

export default router;
