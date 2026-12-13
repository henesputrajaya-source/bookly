import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./category.service.js";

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

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil dihapus",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};