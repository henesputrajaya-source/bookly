
import { useEffect, useState } from "react";
import { useConfirm } from "../utils/confirm";
import {
  BookOpen,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Package,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

const initialForm = {
  title: "",
  author: "",
  publisher: "",
  publication_year: "",
  isbn: "",
  category_id: "",
  total_stock: 1,
  shelf_location: "",
  description: "",
  cover_url: "",
};

function BooksManagement() {
  const confirm = useConfirm();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentYear = new Date().getFullYear();

  // Mengambil data buku dan kategori
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookResponse, categoryResponse] =
        await Promise.all([
          api.get("/books"),
          api.get("/categories"),
        ]);

      setBooks(
        Array.isArray(bookResponse.data?.data)
          ? bookResponse.data.data
          : []
      );

      setCategories(
        Array.isArray(categoryResponse.data?.data)
          ? categoryResponse.data.data
          : []
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Gagal mengambil data buku dan kategori."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Pencarian buku
  const filteredBooks = books.filter((book) => {
    const keyword = search.toLowerCase();

    return (
      (book.title || "").toLowerCase().includes(keyword) ||
      (book.author || "").toLowerCase().includes(keyword) ||
      (book.isbn || "").toLowerCase().includes(keyword)
    );
  });

  // Mengubah nilai form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Membuka modal tambah buku
  const openCreateModal = () => {
    setEditingBook(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  };

  // Membuka modal edit buku
  const openEditModal = (book) => {
    setEditingBook(book);

    setForm({
      title: book.title || "",
      author: book.author || "",
      publisher: book.publisher || "",
      publication_year: book.publication_year ?? "",
      isbn: book.isbn || "",
      category_id: book.category_id ?? "",
      total_stock: book.total_stock ?? 1,
      shelf_location: book.shelf_location || "",
      description: book.description || "",
      cover_url: book.cover_url || "",
    });

    setError("");
    setModalOpen(true);
  };

  // Menutup modal
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setError("");
  };

  // Menyimpan buku
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const totalStock = Number(form.total_stock);
    const categoryId = Number(form.category_id);
    const publicationYear = form.publication_year
      ? Number(form.publication_year)
      : null;

    if (!Number.isInteger(totalStock) || totalStock < 0) {
      setError("Stok harus berupa bilangan bulat dan tidak boleh negatif.");
      return;
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      setError("Silakan pilih kategori buku.");
      return;
    }

    if (
      publicationYear !== null &&
      (!Number.isInteger(publicationYear) ||
        publicationYear < 1000 ||
        publicationYear > currentYear + 1)
    ) {
      setError("Tahun terbit tidak valid.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        publisher: form.publisher.trim() || null,
        publication_year: publicationYear,
        isbn: form.isbn.trim() || null,
        category_id: categoryId,
        total_stock: totalStock,
        shelf_location: form.shelf_location.trim() || null,
        description: form.description.trim() || null,
        cover_url: form.cover_url.trim() || null,
      };

      if (editingBook) {
        await api.put(`/books/${editingBook.id}`, payload);
        setSuccess("Data buku berhasil diperbarui.");
      } else {
        await api.post("/books", payload);
        setSuccess("Buku baru berhasil ditambahkan.");
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingBook(null);

      await fetchData();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal menyimpan data buku.")
      );
    } finally {
      setSaving(false);
    }
  };

  // Menghapus buku
  const handleDelete = async (book) => {
    if (deletingId !== null) return;

    const confirmed = await confirm({
      title: "Hapus buku?",
      message: `Apakah kamu yakin ingin menghapus buku "${book.title}"?`,
      confirmText: "Ya, hapus",
      tone: "danger",
    });

    if (!confirmed) return;

    try {
      setDeletingId(book.id);
      setError("");
      setSuccess("");

      await api.delete(`/books/${book.id}`);

      setSuccess("Buku berhasil dihapus.");
      await fetchData();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal menghapus buku.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="books-management">
      <div className="books-management-heading">
        <div>
          <span className="books-eyebrow">
            PENGELOLAAN KOLEKSI
          </span>
          <h1>Manajemen Buku</h1>
          <p>
            Kelola koleksi buku perpustakaan SMA Babussalam.
          </p>
        </div>

        <button
          type="button"
          className="books-add-button"
          onClick={openCreateModal}
          disabled={saving || deletingId !== null}
        >
          <Plus size={18} />
          Tambah Buku
        </button>
      </div>

      {error && (
        <div className="books-alert books-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="books-alert books-alert-success">
          {success}
        </div>
      )}

      <div className="books-summary">
        <div className="books-summary-icon">
          <BookOpen size={24} />
        </div>

        <div>
          <span>Total Judul Buku</span>
          <h2>{books.length}</h2>
        </div>

        <div className="books-summary-icon">
          <Package size={24} />
        </div>

        <div>
          <span>Total Stok Buku</span>
          <h2>
            {books.reduce(
              (total, book) =>
                total + Number(book.total_stock || 0),
              0
            )}
          </h2>
        </div>
      </div>

      <div className="books-toolbar">
        <div className="books-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Cari judul, penulis, atau ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="books-refresh-button"
          onClick={fetchData}
          disabled={loading || saving || deletingId !== null}
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          {loading ? "Memuat..." : "Perbarui"}
        </button>
      </div>

      {loading ? (
        <div className="books-empty">
          Memuat data buku...
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="books-empty">
          <BookOpen size={38} />
          <h3>Buku tidak ditemukan</h3>
          <p>
            Coba kata kunci lain atau tambahkan buku baru.
          </p>
        </div>
      ) : (
        <div className="books-table-wrapper">
          <table className="books-table">
            <thead>
              <tr>
                <th>Informasi Buku</th>
                <th>Kategori</th>
                <th>Tahun</th>
                <th>Lokasi Rak</th>
                <th>Stok</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredBooks.map((book) => (
                <tr key={book.id}>
                  <td>
                    <div className="books-table-info">
                      {book.cover_url ? (
                        <img
                          src={book.cover_url}
                          alt={book.title}
                        />
                      ) : (
                        <div className="books-cover-placeholder">
                          <BookOpen size={22} />
                        </div>
                      )}

                      <div>
                        <strong>{book.title}</strong>
                        <span>{book.author}</span>
                      </div>
                    </div>
                  </td>

                  <td>{book.category_name || "-"}</td>
                  <td>{book.publication_year || "-"}</td>
                  <td>{book.shelf_location || "-"}</td>

                  <td>
                    <strong>
                      {book.available_stock ?? 0}
                    </strong>

                    <span className="books-stock-total">
                      {" "}/ {book.total_stock ?? 0}
                    </span>
                  </td>

                  <td>
                    <div className="books-actions">
                      <button
                        type="button"
                        className="books-edit-button"
                        title="Edit buku"
                        disabled={deletingId !== null}
                        onClick={() => openEditModal(book)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="books-delete-button"
                        title="Hapus buku"
                        disabled={deletingId !== null}
                        onClick={() => handleDelete(book)}
                      >
                        {deletingId === book.id ? (
                          <RefreshCw size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div
          className="books-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="books-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="books-modal-header">
              <div>
                <span>FORMULIR KOLEKSI</span>
                <h2>
                  {editingBook ? "Edit Buku" : "Tambah Buku"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup formulir"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="books-form-grid">
                <div className="books-form-field full">
                  <label>Judul Buku *</label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={200}
                    placeholder="Masukkan judul buku"
                  />
                </div>

                <div className="books-form-field">
                  <label>Penulis *</label>
                  <input
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={150}
                    placeholder="Nama penulis"
                  />
                </div>

                <div className="books-form-field">
                  <label>Penerbit</label>
                  <input
                    name="publisher"
                    value={form.publisher}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="Nama penerbit"
                  />
                </div>

                <div className="books-form-field">
                  <label>Tahun Terbit</label>
                  <input
                    type="number"
                    name="publication_year"
                    value={form.publication_year}
                    onChange={handleChange}
                    min="1000"
                    max={currentYear + 1}
                    step="1"
                    placeholder="Contoh: 2024"
                  />
                </div>

                <div className="books-form-field">
                  <label>ISBN</label>
                  <input
                    name="isbn"
                    value={form.isbn}
                    onChange={handleChange}
                    maxLength={20}
                    placeholder="Nomor ISBN"
                  />
                </div>

                <div className="books-form-field">
                  <label>Kategori *</label>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih kategori</option>

                    {categories.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="books-form-field">
                  <label>Stok Total *</label>
                  <input
                    type="number"
                    name="total_stock"
                    value={form.total_stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    required
                  />

                  {editingBook && (
                    <small>
                      Stok tersedia saat ini:{" "}
                      {editingBook.available_stock}
                    </small>
                  )}
                </div>

                <div className="books-form-field">
                  <label>Lokasi Rak</label>
                  <input
                    name="shelf_location"
                    value={form.shelf_location}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Contoh: Rak A-01"
                  />
                </div>

                <div className="books-form-field full">
                  <label>URL Sampul Buku</label>
                  <input
                    type="url"
                    name="cover_url"
                    value={form.cover_url}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="books-form-field full">
                  <label>Deskripsi</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Deskripsi singkat buku..."
                  />
                </div>
              </div>

              {error && (
                <div className="books-alert books-alert-error">
                  {error}
                </div>
              )}

              <div className="books-form-actions">
                <button
                  type="button"
                  className="books-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="books-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Menyimpan..."
                    : editingBook
                      ? "Simpan Perubahan"
                      : "Tambah Buku"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BooksManagement;
