
import pool from "../../config/database.js";

// Menangani kategori duplikat
const handleCategoryError = (error) => {
  if (
    error.code === "23505" &&
    error.constraint === "categories_name_key"
  ) {
    const conflictError = new Error(
      "Nama kategori sudah digunakan."
    );

    conflictError.statusCode = 409;
    throw conflictError;
  }

  throw error;
};

// Mengambil semua kategori
export const getAllCategories = async () => {
  const result = await pool.query(
    `SELECT
      id,
      name,
      description,
      created_at
    FROM categories
    ORDER BY name ASC`
  );

  return result.rows;
};

// Mengambil kategori berdasarkan ID
export const getCategoryById = async (id) => {
  const result = await pool.query(
    `SELECT
      id,
      name,
      description,
      created_at
    FROM categories
    WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Kategori tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Menambahkan kategori
export const createCategory = async (data) => {
  const { name, description } = data;

  try {
    const result = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES ($1, $2)
       RETURNING id, name, description, created_at`,
      [name, description ?? null]
    );

    return result.rows[0];
  } catch (error) {
    handleCategoryError(error);
  }
};

// Memperbarui kategori
export const updateCategory = async (id, data) => {
  try {
    const existingCategory = await pool.query(
      "SELECT id FROM categories WHERE id = $1",
      [id]
    );

    if (existingCategory.rows.length === 0) {
      const error = new Error("Kategori tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    const { name, description } = data;

    const result = await pool.query(
      `UPDATE categories
       SET
         name = COALESCE($1, name),
         description = CASE
           WHEN $2::boolean THEN $3
           ELSE description
         END
       WHERE id = $4
       RETURNING id, name, description, created_at`,
      [
        name ?? null,
        Object.hasOwn(data, "description"),
        description ?? null,
        id,
      ]
    );

    return result.rows[0];
  } catch (error) {
    handleCategoryError(error);
  }
};

// Menghapus kategori
export const deleteCategory = async (id) => {
  const result = await pool.query(
    `DELETE FROM categories
     WHERE id = $1
     RETURNING id, name`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Kategori tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};
