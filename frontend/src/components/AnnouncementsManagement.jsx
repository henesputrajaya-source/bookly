
import { useCallback, useEffect, useState } from "react";
import { useConfirm } from "../utils/confirm";
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Send,
  FileText,
  X,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

function AnnouncementsManagement() {
  const confirm = useConfirm();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    is_published: false,
  });

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/announcements/admin");
      const data = response.data?.data;

      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal mengambil data pengumuman.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const resetForm = () => {
    if (saving) return;

    setForm({
      title: "",
      content: "",
      is_published: false,
    });

    setEditingId(null);
    setFormError("");
    setShowForm(false);
  };

  const validateForm = () => {
    const title = form.title.trim();
    const content = form.content.trim();

    if (title.length < 5) {
      return "Judul pengumuman minimal 5 karakter.";
    }

    if (title.length > 200) {
      return "Judul pengumuman maksimal 200 karakter.";
    }

    if (content.length < 10) {
      return "Isi pengumuman minimal 10 karakter.";
    }

    if (typeof form.is_published !== "boolean") {
      return "Status publikasi tidak valid.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");
      setFormError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        is_published: form.is_published,
      };

      if (editingId) {
        await api.put(`/announcements/${editingId}`, payload);
        setSuccess("Pengumuman berhasil diperbarui.");
      } else {
        await api.post("/announcements", payload);
        setSuccess("Pengumuman berhasil dibuat.");
      }

      setForm({
        title: "",
        content: "",
        is_published: false,
      });

      setEditingId(null);
      setShowForm(false);

      await fetchAnnouncements();
    } catch (err) {
      setFormError(
        getErrorMessage(err, "Gagal menyimpan pengumuman.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    if (saving || deletingId !== null) return;

    setEditingId(item.id);

    setForm({
      title: item.title || "",
      content: item.content || "",
      is_published: Boolean(item.is_published),
    });

    setShowForm(true);
    setError("");
    setFormError("");
    setSuccess("");
  };

  const handleDelete = async (item) => {
    if (saving || deletingId !== null) return;

    const confirmed = await confirm({
      title: "Hapus pengumuman?",
      message: `Hapus pengumuman "${item.title}"?`,
      confirmText: "Ya, hapus",
      tone: "danger",
    });

    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      setError("");
      setSuccess("");

      await api.delete(`/announcements/${item.id}`);

      setSuccess("Pengumuman berhasil dihapus.");

      if (editingId === item.id) {
        setForm({
          title: "",
          content: "",
          is_published: false,
        });
        setEditingId(null);
        setShowForm(false);
      }

      await fetchAnnouncements();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal menghapus pengumuman.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <section className="announcements-management">
      <div className="announcements-management-heading">
        <div>
          <h2>Pengumuman Perpustakaan</h2>
          <p>
            Kelola informasi dan pemberitahuan untuk anggota.
          </p>
        </div>

        <button
          className="announcements-add-button"
          disabled={saving || deletingId !== null}
          onClick={() => {
            if (saving || deletingId !== null) return;

            setForm({
              title: "",
              content: "",
              is_published: false,
            });

            setEditingId(null);
            setShowForm(true);
            setError("");
            setFormError("");
            setSuccess("");
          }}
        >
          <Plus size={18} />
          Buat Pengumuman
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-alert admin-alert-success">
          {success}
        </div>
      )}

      {showForm && (
        <form
          className="announcements-form"
          onSubmit={handleSubmit}
        >
          <div className="announcements-form-heading">
            <h3>
              {editingId ? "Edit Pengumuman" : "Pengumuman Baru"}
            </h3>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              title="Tutup formulir"
            >
              <X size={19} />
            </button>
          </div>

          {formError && (
            <div className="admin-alert admin-alert-error">
              {formError}
            </div>
          )}

          <label htmlFor="announcement-title">
            Judul Pengumuman
          </label>

          <input
            id="announcement-title"
            type="text"
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                title: e.target.value,
              }));
              setFormError("");
            }}
            placeholder="Masukkan judul pengumuman"
            minLength={5}
            maxLength={200}
            required
            disabled={saving}
          />

          <small>
            {form.title.trim().length}/200 karakter (minimal 5).
          </small>

          <label htmlFor="announcement-content">
            Isi Pengumuman
          </label>

          <textarea
            id="announcement-content"
            value={form.content}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                content: e.target.value,
              }));
              setFormError("");
            }}
            placeholder="Tuliskan isi pengumuman..."
            rows={6}
            minLength={10}
            required
            disabled={saving}
          />

          <small>
            Minimal 10 karakter.
          </small>

          <label className="announcements-publish-option">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  is_published: e.target.checked,
                }))
              }
              disabled={saving}
            />
            Terbitkan langsung ke halaman publik
          </label>

          <div className="announcements-form-actions">
            <button
              type="button"
              className="announcements-cancel-button"
              onClick={resetForm}
              disabled={saving}
            >
              Batal
            </button>

            <button
              type="submit"
              className="announcements-save-button"
              disabled={saving}
            >
              <Send size={16} />
              {saving ? "Menyimpan..." : "Simpan Pengumuman"}
            </button>
          </div>
        </form>
      )}

      <div className="announcements-admin-toolbar">
        <button
          type="button"
          className={`announcements-refresh-button ${loading ? "is-loading" : ""
            }`}
          onClick={fetchAnnouncements}
          disabled={loading || saving || deletingId !== null}
        >
          <RefreshCw size={16} />
          <span>{loading ? "Memuat..." : "Muat Ulang"}</span>
        </button>
      </div>

      {loading ? (
        <div className="admin-empty">
          Memuat data pengumuman...
        </div>
      ) : announcements.length === 0 ? (
        <div className="admin-empty">
          <Megaphone size={36} />
          <h3>Belum ada pengumuman</h3>
          <p>Buat pengumuman pertama untuk perpustakaan.</p>
        </div>
      ) : (
        <div className="announcements-admin-list">
          {announcements.map((item) => (
            <article
              className="announcement-admin-card"
              key={item.id}
            >
              <div className="announcement-admin-icon">
                <FileText size={21} />
              </div>

              <div className="announcement-admin-content">
                <div className="announcement-admin-meta">
                  <span
                    className={
                      item.is_published
                        ? "announcement-status published"
                        : "announcement-status draft"
                    }
                  >
                    {item.is_published ? "Diterbitkan" : "Draft"}
                  </span>

                  <span>
                    {formatDate(
                      item.published_at || item.created_at
                    )}
                  </span>
                </div>

                <h3>{item.title}</h3>
                <p>{item.content}</p>

                <small>
                  Dibuat oleh {item.creator_name || "Admin"}
                </small>
              </div>

              <div className="announcement-admin-actions">
                <button
                  type="button"
                  title="Edit pengumuman"
                  onClick={() => handleEdit(item)}
                  disabled={
                    saving ||
                    deletingId !== null
                  }
                >
                  <Pencil size={17} />
                </button>

                <button
                  type="button"
                  title="Hapus pengumuman"
                  className="delete"
                  onClick={() => handleDelete(item)}
                  disabled={
                    saving ||
                    deletingId !== null
                  }
                >
                  {deletingId === item.id ? (
                    <RefreshCw size={17} />
                  ) : (
                    <Trash2 size={17} />
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AnnouncementsManagement;
