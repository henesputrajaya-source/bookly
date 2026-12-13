
import {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from "./book.service.js";

// Menampilkan seluruh buku
export const index = async (req, res, next) => {
  try {
    const books = await getAllBooks();

    return res.status(200).json({
      success: true,
      message: "Data buku berhasil diambil",
      data: books,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan detail buku
export const show = async (req, res, next) => {
  try {
    const book = await getBookById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Detail buku berhasil diambil",
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// Menambahkan buku
export const store = async (req, res, next) => {
  try {
    const book = await createBook(req.body);

    return res.status(201).json({
      success: true,
      message: "Buku berhasil ditambahkan",
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// Memperbarui buku
export const update = async (req, res, next) => {
  try {
    const book = await updateBook(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Data buku berhasil diperbarui",
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// Menghapus buku
export const destroy = async (req, res, next) => {
  try {
    const book = await deleteBook(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Buku berhasil dihapus",
      data: book,
    });
  } catch (error) {
    next(error);
  }
};
