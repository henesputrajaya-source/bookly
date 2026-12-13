
import { useEffect, useState } from "react";
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Send,
  FileText,
  X,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

function AnnouncementsManagement() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    is_published: false,
  });

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/announcements/admin");
      setAnnouncements(response.data.data || []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal mengambil data pengumuman.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      is_published: false,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await api.put(`/announcements/${editingId}`, form);
        setSuccess("Pengumuman berhasil diperbarui.");
      } else {
        await api.post("/announcements", form);
        setSuccess("Pengumuman berhasil dibuat.");
      }

      resetForm();
      await fetchAnnouncements();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal menyimpan pengumuman.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      content: item.content,
      is_published: item.is_published,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Hapus pengumuman "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/announcements/${item.id}`);

      setSuccess("Pengumuman berhasil dihapus.");
      await fetchAnnouncements();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal menghapus pengumuman.")
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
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
          onClick={() => {
            resetForm();
            setShowForm(true);
            setError("");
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

            <button type="button" onClick={resetForm}>
              <X size={19} />
            </button>
          </div>

          <label htmlFor="announcement-title">
            Judul Pengumuman
          </label>

          <input
            id="announcement-title"
            type="text"
            value={form.title}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                title: e.target.value,
              }))
            }
            placeholder="Masukkan judul pengumuman"
            required
          />

          <label htmlFor="announcement-content">
            Isi Pengumuman
          </label>

          <textarea
            id="announcement-content"
            value={form.content}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                content: e.target.value,
              }))
            }
            placeholder="Tuliskan isi pengumuman..."
            rows={6}
            required
          />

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
            />
            Terbitkan langsung ke halaman publik
          </label>

          <div className="announcements-form-actions">
            <button
              type="button"
              className="announcements-cancel-button"
              onClick={resetForm}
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

                  <span>{formatDate(item.published_at || item.created_at)}</span>
                </div>

                <h3>{item.title}</h3>
                <p>{item.content}</p>

                <small>
                  Dibuat oleh {item.creator_name || "Admin"}
                </small>
              </div>

              <div className="announcement-admin-actions">
                <button
                  title="Edit pengumuman"
                  onClick={() => handleEdit(item)}
                >
                  <Pencil size={17} />
                </button>

                <button
                  title="Hapus pengumuman"
                  className="delete"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={17} />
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
