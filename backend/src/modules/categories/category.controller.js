
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./category.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

// Helper pencatatan aktivitas
const logCategoryActivity = async (userId, action, description) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error("Gagal mencatat aktivitas kategori:", error.message);
  }
};

// Menampilkan semua kategori
export const index = async (req, res, next) => {
  try {
    const categories = await getAllCategories();

    return res.status(200).json({
      success: true,
      message: "Data kategori berhasil diambil",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan kategori berdasarkan ID
export const show = async (req, res, next) => {
  try {
    const category = await getCategoryById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Detail kategori berhasil diambil",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Menambahkan kategori
export const store = async (req, res, next) => {
  try {
    const category = await createCategory(req.body);

    await logCategoryActivity(
      req.user.id,
      "CREATE_CATEGORY",
      `Admin menambahkan kategori "${category.name}".`
    );

    return res.status(201).json({
      success: true,
      message: "Kategori berhasil ditambahkan",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Memperbarui kategori
export const update = async (req, res, next) => {
  try {
    const category = await updateCategory(
      req.params.id,
      req.body
    );

    await logCategoryActivity(
      req.user.id,
      "UPDATE_CATEGORY",
      `Admin memperbarui kategori "${category.name}".`
    );

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil diperbarui",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Menghapus kategori
export const destroy = async (req, res, next) => {
  try {
    const category = await deleteCategory(req.params.id);

    await logCategoryActivity(
      req.user.id,
      "DELETE_CATEGORY",
      `Admin menghapus kategori "${category.name}".`
    );

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil dihapus",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};
