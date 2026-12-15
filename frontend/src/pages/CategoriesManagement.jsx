
import { useCallback, useEffect, useMemo, useState } from "react";
import { useConfirm } from "../utils/confirm";
import {
  Tags,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  FolderOpen,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

function CategoriesManagement() {
  const confirm = useConfirm();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Mengambil data kategori
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");
      const data = response.data?.data;

      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal mengambil data kategori.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Pencarian kategori
  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return categories.filter((category) => {
      return (
        (category.name || "").toLowerCase().includes(keyword) ||
        (category.description || "").toLowerCase().includes(keyword)
      );
    });
  }, [categories, search]);

  // Membuka modal tambah
  const openAddModal = () => {
    setEditingCategory(null);

    setForm({
      name: "",
      description: "",
    });

    setFormError("");
    setError("");
    setModalOpen(true);
  };

  // Membuka modal edit
  const openEditModal = (category) => {
    setEditingCategory(category);

    setForm({
      name: category.name || "",
      description: category.description || "",
    });

    setFormError("");
    setError("");
    setModalOpen(true);
  };

  // Menutup modal
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setFormError("");
  };

  // Mengubah input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  // Menyimpan kategori
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();

    if (name.length < 2) {
      setFormError("Nama kategori minimal 2 karakter.");
      return;
    }

    if (name.length > 100) {
      setFormError("Nama kategori maksimal 100 karakter.");
      return;
    }

    if (description.length > 500) {
      setFormError("Deskripsi maksimal 500 karakter.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setError("");
      setSuccess("");

      const payload = {
        name,
        description: description || null,
      };

      if (editingCategory) {
        await api.put(
          `/categories/${editingCategory.id}`,
          payload
        );

        setSuccess("Kategori berhasil diperbarui.");
      } else {
        await api.post("/categories", payload);

        setSuccess("Kategori berhasil ditambahkan.");
      }

      setModalOpen(false);

      await fetchCategories();
    } catch (err) {
      setFormError(
        getErrorMessage(err, "Gagal menyimpan kategori.")
      );
    } finally {
      setSaving(false);
    }
  };

  // Menghapus kategori
  const handleDelete = async (category) => {
    if (deletingId !== null || saving) return;

    const confirmed = await confirm({
      title: "Hapus kategori?",
      message: `Apakah Anda yakin ingin menghapus kategori "${category.name}"?`,
      confirmText: "Ya, hapus",
      tone: "danger",
    });

    if (!confirmed) return;

    try {
      setDeletingId(category.id);
      setError("");
      setSuccess("");

      await api.delete(`/categories/${category.id}`);

      setSuccess("Kategori berhasil dihapus.");

      await fetchCategories();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Gagal menghapus kategori. Pastikan kategori tidak sedang digunakan oleh buku."
        )
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="categories-management">
      {/* HEADER */}
      <div className="categories-heading">
        <div>
          <span className="categories-eyebrow">
            PENGELOLAAN PERPUSTAKAAN
          </span>

          <h2>Manajemen Kategori</h2>

          <p>
            Kelola kategori untuk mengelompokkan koleksi
            buku perpustakaan.
          </p>
        </div>

        <button
          className="categories-add-button"
          onClick={openAddModal}
          disabled={saving || deletingId !== null}
        >
          <Plus size={18} />
          Tambah Kategori
        </button>
      </div>

      {/* NOTIFIKASI */}
      {error && (
        <div className="categories-alert categories-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="categories-alert categories-alert-success">
          {success}
        </div>
      )}

      {/* STATISTIK */}
      <div className="categories-summary">
        <div className="categories-summary-icon">
          <Tags size={23} />
        </div>

        <div>
          <span>Total Kategori</span>
          <h3>{categories.length}</h3>
        </div>
      </div>

      {/* DAFTAR KATEGORI */}
      <div className="categories-list-section">
        <div className="categories-toolbar">
          <div>
            <h3>Daftar Kategori</h3>
            <p>Seluruh kategori buku yang tersedia.</p>
          </div>

          <button
            className="categories-refresh-button"
            onClick={fetchCategories}
            disabled={loading || deletingId !== null}
          >
            <RefreshCw size={16} />
            {loading ? "Memuat..." : "Perbarui"}
          </button>
        </div>

        {/* PENCARIAN */}
        <div className="categories-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Cari nama atau deskripsi kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* TABEL */}
        {loading ? (
          <div className="categories-empty">
            Memuat data kategori...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-empty">
            <FolderOpen size={38} />

            <h3>
              {search
                ? "Kategori tidak ditemukan"
                : "Belum ada kategori"}
            </h3>

            <p>
              {search
                ? "Coba gunakan kata kunci lain."
                : "Tambahkan kategori untuk mulai mengelola koleksi buku."}
            </p>
          </div>
        ) : (
          <div className="categories-table-wrapper">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Kategori</th>
                  <th>Deskripsi</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category, index) => (
                  <tr key={category.id}>
                    <td>{index + 1}</td>

                    <td>
                      <div className="categories-name">
                        <div className="categories-name-icon">
                          <Tags size={17} />
                        </div>

                        <strong>{category.name}</strong>
                      </div>
                    </td>

                    <td>{category.description || "-"}</td>

                    <td>
                      <div className="categories-actions">
                        <button
                          className="categories-edit-button"
                          title="Edit kategori"
                          onClick={() => openEditModal(category)}
                          disabled={deletingId !== null}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="categories-delete-button"
                          title="Hapus kategori"
                          onClick={() => handleDelete(category)}
                          disabled={deletingId !== null}
                        >
                          {deletingId === category.id ? (
                            <RefreshCw size={16} />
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
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {modalOpen && (
        <div
          className="categories-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="categories-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="categories-modal-header">
              <div>
                <span>
                  {editingCategory
                    ? "PERBARUI DATA"
                    : "KATEGORI BARU"}
                </span>

                <h2>
                  {editingCategory
                    ? "Edit Kategori"
                    : "Tambah Kategori"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="categories-modal-body">
                {formError && (
                  <div className="categories-alert categories-alert-error">
                    {formError}
                  </div>
                )}

                <div className="categories-form-group">
                  <label htmlFor="category-name">
                    Nama Kategori
                    <span>*</span>
                  </label>

                  <input
                    id="category-name"
                    type="text"
                    name="name"
                    placeholder="Contoh: Teknologi"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    disabled={saving}
                  />

                  <small>
                    Minimal 2 dan maksimal 100 karakter.
                  </small>
                </div>

                <div className="categories-form-group">
                  <label htmlFor="category-description">
                    Deskripsi
                  </label>

                  <textarea
                    id="category-description"
                    name="description"
                    placeholder="Tuliskan deskripsi kategori..."
                    value={form.description}
                    onChange={handleChange}
                    maxLength={500}
                    rows={4}
                    disabled={saving}
                  />

                  <small>
                    {form.description.length}/500 karakter.
                  </small>
                </div>
              </div>

              <div className="categories-modal-footer">
                <button
                  type="button"
                  className="categories-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="categories-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Menyimpan..."
                    : editingCategory
                      ? "Simpan Perubahan"
                      : "Simpan Kategori"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default CategoriesManagement;
