
import pool from "../../config/database.js";

// Menampilkan seluruh buku
export const getAllBooks = async () => {
  const result = await pool.query(
    `SELECT
      b.id,
      b.title,
      b.author,
      b.publisher,
      b.publication_year,
      b.isbn,
      b.category_id,
      c.name AS category_name,
      b.total_stock,
      b.available_stock,
      b.shelf_location,
      b.description,
      b.cover_url,
      b.created_at,
      b.updated_at
    FROM books b
    LEFT JOIN categories c ON b.category_id = c.id
    ORDER BY b.created_at DESC`
  );

  return result.rows;
};

// Menampilkan detail buku berdasarkan ID
export const getBookById = async (id) => {
  const result = await pool.query(
    `SELECT
      b.*,
      c.name AS category_name
    FROM books b
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Buku tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Menambahkan buku
export const createBook = async (data) => {
  const {
    title,
    author,
    publisher,
    publication_year,
    isbn,
    category_id,
    total_stock,
    shelf_location,
    description,
    cover_url,
  } = data;

  // Memastikan kategori tersedia
  const category = await pool.query(
    "SELECT id FROM categories WHERE id = $1",
    [category_id]
  );

  if (category.rows.length === 0) {
    const error = new Error("Kategori tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  const result = await pool.query(
    `INSERT INTO books (
      title,
      author,
      publisher,
      publication_year,
      isbn,
      category_id,
      total_stock,
      available_stock,
      shelf_location,
      description,
      cover_url
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10)
    RETURNING *`,
    [
      title,
      author,
      publisher ?? null,
      publication_year ?? null,
      isbn ?? null,
      category_id,
      total_stock,
      shelf_location ?? null,
      description ?? null,
      cover_url ?? null,
    ]
  );

  return result.rows[0];
};

// Memperbarui data buku
export const updateBook = async (id, data) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Mengunci data buku selama proses update
    const existingBook = await client.query(
      "SELECT * FROM books WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (existingBook.rows.length === 0) {
      const error = new Error("Buku tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    const currentBook = existingBook.rows[0];

    // Memeriksa kategori jika category_id diubah
    if (data.category_id !== undefined) {
      const category = await client.query(
        "SELECT id FROM categories WHERE id = $1",
        [data.category_id]
      );

      if (category.rows.length === 0) {
        const error = new Error("Kategori tidak ditemukan");
        error.statusCode = 404;
        throw error;
      }
    }

    // Menghitung jumlah buku yang sedang dipinjam
    const borrowedStock =
      Number(currentBook.total_stock) -
      Number(currentBook.available_stock);

    const updatedData = {
      ...currentBook,
      ...data,
    };

    // Memastikan total stok tidak kurang dari buku yang dipinjam
    if (Number(updatedData.total_stock) < borrowedStock) {
      const error = new Error(
        "Total stok tidak boleh lebih kecil dari jumlah buku yang sedang dipinjam"
      );
      error.statusCode = 400;
      throw error;
    }

    // Menghitung stok tersedia yang baru
    const newAvailableStock =
      Number(updatedData.total_stock) - borrowedStock;

    const result = await client.query(
      `UPDATE books SET
        title = $1,
        author = $2,
        publisher = $3,
        publication_year = $4,
        isbn = $5,
        category_id = $6,
        total_stock = $7,
        available_stock = $8,
        shelf_location = $9,
        description = $10,
        cover_url = $11,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $12
      RETURNING *`,
      [
        updatedData.title,
        updatedData.author,
        updatedData.publisher,
        updatedData.publication_year,
        updatedData.isbn,
        updatedData.category_id,
        updatedData.total_stock,
        newAvailableStock,
        updatedData.shelf_location,
        updatedData.description,
        updatedData.cover_url,
        id,
      ]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Menghapus buku
export const deleteBook = async (id) => {
  const result = await pool.query(
    `DELETE FROM books
     WHERE id = $1
     RETURNING id, title`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Buku tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};
